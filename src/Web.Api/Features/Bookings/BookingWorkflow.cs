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
using HouseOfOrality.Features.PartnerSpace;
using HouseOfOrality.Features.Partnerships;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace HouseOfOrality.Features.Bookings;

/* ============================================================================
   The configurable booking rules of module 2 (appsettings, section "Booking"):
   - OverbookingPercent      : seats sold above capacity, in % (default 0);
   - BookingDeadlineHours    : no booking or change this close to the start;
   - FreeCancellationHours   : cancelling later than this costs a penalty;
   - LatePenaltyPercent      : the penalty, in % of the booking amount.
   ========================================================================== */
public sealed record BookingRules(int OverbookingPercent, int BookingDeadlineHours, int FreeCancellationHours, int LatePenaltyPercent)
{
    public static BookingRules From(IConfiguration configuration) => new(
        configuration.GetValue("Booking:OverbookingPercent", 0),
        configuration.GetValue("Booking:BookingDeadlineHours", 2),
        configuration.GetValue("Booking:FreeCancellationHours", 48),
        configuration.GetValue("Booking:LatePenaltyPercent", 50));

    /// <summary>Seats that may be sold on a session, overbooking included.</summary>
    public int SellableSeats(int capacity) => capacity + capacity * OverbookingPercent / 100;

    public bool TooLateToBook(DateTimeOffset startsAtUtc, DateTimeOffset now) =>
        startsAtUtc - now < TimeSpan.FromHours(BookingDeadlineHours);

    public decimal CancellationPenalty(decimal amount, DateTimeOffset startsAtUtc, DateTimeOffset now) =>
        startsAtUtc - now < TimeSpan.FromHours(FreeCancellationHours)
            ? Math.Round(amount * LatePenaltyPercent / 100m, 2)
            : 0m;
}

public static class BookingWorkflowErrors
{
    public static readonly Error SessionNotFound = Error.NotFound(
        "Bookings.SessionNotFound", "The session does not exist.");

    public static readonly Error SessionNotBookable = Error.Problem(
        "Bookings.SessionNotBookable", "The session is cancelled, past, or starts too soon to book.");

    public static readonly Error NotEnoughPlaces = Error.Conflict(
        "Bookings.NotEnoughPlaces", "Not enough places left on the session.");

    public static readonly Error NotModifiable = Error.Problem(
        "Bookings.NotModifiable", "A cancelled or completed booking cannot be changed.");

    public static readonly Error OtherActivity = Error.Problem(
        "Bookings.OtherActivity", "A booking can only move to another session of the same activity.");

    public static readonly Error CustomerRequired = Error.Problem(
        "Bookings.CustomerRequired", "A bulk booking needs a partner or a customer.");
}

internal static class BookingWorkflowChecks
{
    /// <summary>Checks that <paramref name="seats"/> more seats fit on the session.</summary>
    public static async Task<Error?> CheckRoomAsync(
        ApplicationDbContext context, ActivityInstance session, int seats, BookingRules rules,
        DateTimeOffset now, Guid? ignoredBookingId, CancellationToken cancellationToken)
    {
        if (session.IsCancelled || rules.TooLateToBook(session.StartsAtUtc, now))
        {
            return BookingWorkflowErrors.SessionNotBookable;
        }

        int booked = await context.Bookings
            .Where(b => b.ActivityInstanceId == session.Id
                && b.Status != BookingStatus.Cancelled
                && b.Id != ignoredBookingId)
            .SumAsync(b => (int?)b.Seats, cancellationToken) ?? 0;

        return booked + seats > rules.SellableSeats(session.Capacity) ? BookingWorkflowErrors.NotEnoughPlaces : null;
    }
}

/* ============================================================================
   Modify: change the number of seats, or move to another session of the
   same activity. Amounts are recomputed with the booking's own discount.
   ========================================================================== */
public static class ModifyBooking
{
    public sealed record Request(int Seats, Guid? ActivityInstanceId);

    public sealed record Response(Guid Id, Guid ActivityInstanceId, int Seats, decimal GrossAmount, decimal TotalAmount, string Status);

    public sealed record Command(Guid BookingId, int Seats, Guid? ActivityInstanceId) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.BookingId).NotEmpty();
            RuleFor(x => x.Seats).InclusiveBetween(1, 500);
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider, IConfiguration configuration)
        : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            var rules = BookingRules.From(configuration);
            DateTimeOffset now = dateTimeProvider.UtcNow;

            Booking? booking = await context.Bookings
                .Include(b => b.ActivityInstance).ThenInclude(i => i.Activity)
                .SingleOrDefaultAsync(b => b.Id == command.BookingId, cancellationToken);
            if (booking is null)
            {
                return Result.Failure<Response>(BookingErrors.BookingNotFound(command.BookingId));
            }

            if (booking.Status is BookingStatus.Cancelled or BookingStatus.Completed)
            {
                return Result.Failure<Response>(BookingWorkflowErrors.NotModifiable);
            }

            ActivityInstance session = booking.ActivityInstance;
            if (command.ActivityInstanceId is Guid target && target != session.Id)
            {
                ActivityInstance? other = await context.ActivityInstances
                    .Include(i => i.Activity)
                    .SingleOrDefaultAsync(i => i.Id == target, cancellationToken);
                if (other is null)
                {
                    return Result.Failure<Response>(BookingWorkflowErrors.SessionNotFound);
                }

                if (other.ActivityId != session.ActivityId)
                {
                    return Result.Failure<Response>(BookingWorkflowErrors.OtherActivity);
                }

                session = other;
            }

            Error? room = await BookingWorkflowChecks.CheckRoomAsync(context, session, command.Seats, rules, now, booking.Id, cancellationToken);
            if (room is not null)
            {
                return Result.Failure<Response>(room);
            }

            booking.ActivityInstanceId = session.Id;
            booking.ActivityInstance = session;
            booking.Seats = command.Seats;
            booking.GrossAmount = session.Activity.BasePrice * command.Seats;
            booking.TotalAmount = booking.GrossAmount - PartnerSpaceReads.Saving(booking.GrossAmount, booking.DiscountPercent);

            await context.SaveChangesAsync(cancellationToken);

            return new Response(booking.Id, session.Id, booking.Seats, booking.GrossAmount, booking.TotalAmount,
                PartnerSpaceVocabulary.Status(booking.Status));
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("bookings/{id:guid}", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, request.Seats, request.ActivityInstanceId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsUpdate));
        }
    }
}

/* ============================================================================
   Bulk booking: several sessions booked in one go, for a partner (an agency
   booking a season) or one customer. All lines pass, or none is saved.
   A partner with a contract in force gets its discount and is invoiced later.
   ========================================================================== */
public static class BulkBooking
{
    public sealed record Line(Guid ActivityInstanceId, int Seats);

    public sealed record Request(Guid? PartnerId, string? CustomerName, string? Email, IReadOnlyList<Line> Lines);

    public sealed record LineResponse(Guid Id, string Reference, Guid ActivityInstanceId, int Seats, decimal TotalAmount);

    public sealed record Response(int Count, int Seats, decimal TotalAmount, IReadOnlyList<LineResponse> Bookings);

    public sealed record Command(Guid? PartnerId, string? CustomerName, string? Email, IReadOnlyList<Line> Lines) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Lines).NotEmpty().Must(l => l.Count <= 50).WithMessage("A bulk booking holds between 1 and 50 lines.");
            RuleForEach(x => x.Lines).ChildRules(line =>
            {
                line.RuleFor(l => l.ActivityInstanceId).NotEmpty();
                line.RuleFor(l => l.Seats).InclusiveBetween(1, 500);
            });
            RuleFor(x => x.Email).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.Email));
            RuleFor(x => x.CustomerName).MaximumLength(200);
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider, IConfiguration configuration)
        : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            if (command.PartnerId is null && string.IsNullOrWhiteSpace(command.Email))
            {
                return Result.Failure<Response>(BookingWorkflowErrors.CustomerRequired);
            }

            var rules = BookingRules.From(configuration);
            DateTimeOffset now = dateTimeProvider.UtcNow;

            Partner? partner = null;
            Contract? contract = null;
            if (command.PartnerId is Guid partnerId)
            {
                partner = await context.Partners.SingleOrDefaultAsync(p => p.Id == partnerId, cancellationToken);
                if (partner is null)
                {
                    return Result.Failure<Response>(BookingErrors.PartnerNotFound(partnerId));
                }

                contract = await PartnerSpaceReads.ContractInForceAsync(context, partnerId, now, cancellationToken);
            }

            await using IDbContextTransaction transaction = await context.Database.BeginTransactionAsync(cancellationToken);
            var created = new List<Booking>();

            foreach (Line line in command.Lines)
            {
                ActivityInstance? session = await context.ActivityInstances
                    .Include(i => i.Activity)
                    .SingleOrDefaultAsync(i => i.Id == line.ActivityInstanceId, cancellationToken);
                if (session is null)
                {
                    return Result.Failure<Response>(BookingWorkflowErrors.SessionNotFound);
                }

                // Lines of this same request already count against the session.
                int pending = created.Where(b => b.ActivityInstanceId == session.Id).Sum(b => b.Seats);
                Error? room = await BookingWorkflowChecks.CheckRoomAsync(context, session, line.Seats + pending, rules, now, null, cancellationToken);
                if (room is not null)
                {
                    return Result.Failure<Response>(room);
                }

                decimal discount = contract?.DiscountPercent ?? 0m;
                decimal gross = session.Activity.BasePrice * line.Seats;
                created.Add(new Booking
                {
                    Id = Guid.NewGuid(),
                    ActivityInstanceId = session.Id,
                    ActivityInstance = session,
                    PartnerId = partner?.Id,
                    UserId = partner is null ? $"guest:{command.Email!.Trim()}" : null,
                    Seats = line.Seats,
                    Status = BookingStatus.Confirmed,
                    BookedAtUtc = now,
                    Reference = $"RB-{now:yyMMdd}-{RandomNumberGenerator.GetHexString(4)}",
                    GrossAmount = gross,
                    DiscountPercent = discount,
                    TotalAmount = gross - PartnerSpaceReads.Saving(gross, discount),
                    BillingStatus = partner is null ? BillingStatus.NotApplicable : BillingStatus.ToInvoice,
                    Currency = session.Activity.Currency,
                    Metadata = JsonDocument.Parse(JsonSerializer.Serialize(new
                    {
                        channel = "bulk",
                        contractId = contract?.Id,
                        customerName = command.CustomerName,
                        email = command.Email
                    }))
                });
            }

            context.Bookings.AddRange(created);
            await context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return new Response(
                created.Count,
                created.Sum(b => b.Seats),
                created.Sum(b => b.TotalAmount),
                created.Select(b => new LineResponse(b.Id, b.Reference!, b.ActivityInstanceId, b.Seats, b.TotalAmount)).ToList());
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("bookings/bulk", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.PartnerId, request.CustomerName, request.Email, request.Lines ?? []);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Bookings).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.BookingsCreate));
        }
    }
}
