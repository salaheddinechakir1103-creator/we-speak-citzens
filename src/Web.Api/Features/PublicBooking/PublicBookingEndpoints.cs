using System.Security.Cryptography;
using System.Text.Json;
using FluentValidation;
using HouseOfOrality.Authorization;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.PartnerSpace;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.PublicBooking;

public static class PublicBookingErrors
{
    public static readonly Error SessionNotFound = Error.NotFound(
        "PublicBooking.SessionNotFound", "The session does not exist for this activity.");

    public static readonly Error SessionNotBookable = Error.Problem(
        "PublicBooking.SessionNotBookable", "The session is past or cancelled.");

    public static readonly Error NotEnoughPlaces = Error.Conflict(
        "PublicBooking.NotEnoughPlaces", "Not enough places left on this session.");
}

/* ============================================================================
   Booking by an individual from the public website. No account is needed:
   the customer leaves a name and an e-mail, pays by card (simulated until a
   payment provider is plugged in), and the place is confirmed at once.
   ========================================================================== */
public static class CreatePublicBooking
{
    public sealed record Request(Guid ActivityId, Guid SessionId, int Seats, string CustomerName, string Email, string? Phone, string? Note);

    public sealed record Response(Guid Id, string Reference, string Status, int Seats, decimal UnitPrice, decimal TotalAmount, string Currency);

    public sealed record Command(Guid ActivityId, Guid SessionId, int Seats, string CustomerName, string Email, string? Phone, string? Note) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityId).NotEmpty();
            RuleFor(x => x.SessionId).NotEmpty();
            RuleFor(x => x.Seats).InclusiveBetween(1, 10);
            RuleFor(x => x.CustomerName).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Email).NotEmpty().EmailAddress().MaximumLength(320);
            RuleFor(x => x.Phone).MaximumLength(40);
            RuleFor(x => x.Note).MaximumLength(2000);
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            DateTimeOffset now = dateTimeProvider.UtcNow;

            ActivityInstance? session = await context.ActivityInstances
                .Include(i => i.Activity)
                .SingleOrDefaultAsync(i => i.Id == command.SessionId, cancellationToken);
            if (session is null || session.ActivityId != command.ActivityId || !session.Activity.IsPublished)
            {
                return Result.Failure<Response>(PublicBookingErrors.SessionNotFound);
            }

            if (session.IsCancelled || session.StartsAtUtc <= now)
            {
                return Result.Failure<Response>(PublicBookingErrors.SessionNotBookable);
            }

            int booked = await PartnerSpaceReads.BookedSeatsAsync(context, session.Id, cancellationToken);
            if (booked + command.Seats > session.Capacity)
            {
                return Result.Failure<Response>(PublicBookingErrors.NotEnoughPlaces);
            }

            decimal total = session.Activity.BasePrice * command.Seats;
            string reference = $"RS-{now:yyMMdd}-{RandomNumberGenerator.GetHexString(4)}";
            string email = command.Email.Trim();

            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                ActivityInstanceId = session.Id,
                ActivityInstance = session,
                UserId = $"guest:{email}",
                Seats = command.Seats,
                Status = BookingStatus.Confirmed,
                BookedAtUtc = now,
                Reference = reference,
                GrossAmount = total,
                DiscountPercent = 0,
                TotalAmount = total,
                BillingStatus = BillingStatus.NotApplicable,
                Currency = session.Activity.Currency,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(new
                {
                    channel = "public-site",
                    customerName = command.CustomerName.Trim(),
                    email,
                    phone = command.Phone,
                    note = command.Note
                }))
            };

            // Card payment is simulated: no card data ever reaches this API.
            booking.Payments.Add(new BookingPayment
            {
                Id = Guid.NewGuid(),
                BookingId = booking.Id,
                Booking = booking,
                PaidAtUtc = now,
                Amount = total,
                Currency = booking.Currency,
                Status = PaymentStatus.Succeeded,
                Method = PaymentMethod.Card,
                ProviderReference = $"SIMULATION-{reference}",
                Metadata = JsonDocument.Parse("""{"simulated":true}""")
            });

            context.Bookings.Add(booking);
            await context.SaveChangesAsync(cancellationToken);

            return new Response(booking.Id, reference, "confirmed", booking.Seats, session.Activity.BasePrice, total, booking.Currency);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("public-bookings", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.ActivityId, request.SessionId, request.Seats, request.CustomerName, request.Email, request.Phone, request.Note);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            })
            .WithTags(Tags.PublishedCatalogue)
            .AllowAnonymous()
            .RequireRateLimiting(RateLimitingPolicies.Authentication);
        }
    }
}

/* ============================================================================
   All bookings, partners and individuals together, for the back-office.
   ========================================================================== */
public static class GetBookingsOverview
{
    public sealed record Response(
        Guid Id,
        string Reference,
        DateTimeOffset BookedAtUtc,
        string CustomerType,
        string? PartnerName,
        string? CustomerName,
        string? Email,
        string ActivityTitle,
        DateTimeOffset SessionStartsAtUtc,
        int Seats,
        decimal GrossAmount,
        decimal DiscountPercent,
        decimal TotalAmount,
        string Status,
        string Payment);

    public sealed record Query(int Take) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.Take).InclusiveBetween(1, 500);
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            var rows = await context.Bookings
                .AsNoTracking()
                .OrderByDescending(b => b.BookedAtUtc)
                .Take(query.Take)
                .Select(b => new
                {
                    b.Id,
                    b.Reference,
                    b.BookedAtUtc,
                    b.PartnerId,
                    PartnerName = b.Partner != null ? (b.Partner.TradeName ?? b.Partner.LegalName) : null,
                    PartnerEmail = b.Partner != null ? b.Partner.ContactEmail : null,
                    b.UserId,
                    b.Metadata,
                    b.ActivityInstance.Activity.Title,
                    b.ActivityInstance.StartsAtUtc,
                    b.Seats,
                    b.GrossAmount,
                    b.DiscountPercent,
                    b.TotalAmount,
                    b.Status,
                    b.BillingStatus,
                    Paid = b.Payments.Any(p => p.Status == PaymentStatus.Succeeded)
                })
                .ToListAsync(cancellationToken);

            return rows.Select(b =>
            {
                bool partner = b.PartnerId.HasValue;
                string? name = Read(b.Metadata, "customerName");
                string? email = partner ? b.PartnerEmail : Read(b.Metadata, "email");
                string payment = b.Paid ? "paid"
                    : b.BillingStatus switch
                    {
                        BillingStatus.Invoiced => "invoiced",
                        BillingStatus.Settled => "settled",
                        BillingStatus.ToInvoice => "toInvoice",
                        _ => "pending"
                    };

                return new Response(
                    b.Id,
                    b.Reference ?? b.Id.ToString("N")[..8].ToUpperInvariant(),
                    b.BookedAtUtc,
                    partner ? "partner" : "individual",
                    b.PartnerName,
                    name,
                    email,
                    b.Title,
                    b.StartsAtUtc,
                    b.Seats,
                    b.GrossAmount == 0 ? b.TotalAmount : b.GrossAmount,
                    b.DiscountPercent,
                    b.TotalAmount,
                    PartnerSpaceVocabulary.Status(b.Status),
                    payment);
            }).ToList();
        }

        private static string? Read(JsonDocument metadata, string key) =>
            metadata.RootElement.ValueKind == JsonValueKind.Object
            && metadata.RootElement.TryGetProperty(key, out JsonElement value)
            && value.ValueKind == JsonValueKind.String
                ? value.GetString()
                : null;
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("bookings/overview", async (int? take, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(take ?? 200), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsGet));
        }
    }
}
