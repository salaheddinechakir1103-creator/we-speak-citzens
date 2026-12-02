using System.Security.Cryptography;
using System.Text.Json;
using FluentValidation;
using HouseOfOrality.Authentication;
using HouseOfOrality.Authorization;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Partnerships;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.PartnerSpace;

/* ============================================================================
   Partner portal (module 3). Every call reads the partner from the connected
   account: no endpoint accepts a partner id, so a partner can never reach
   another partner's data by changing a parameter.
   ========================================================================== */

public static class GetMyPartnerProfile
{
    public sealed record ContractResponse(
        Guid Id,
        string ContractNumber,
        DateTimeOffset EffectiveFromUtc,
        DateTimeOffset? EffectiveToUtc,
        decimal DiscountPercent,
        int AnnualSeatQuota,
        decimal? CreditLimit,
        string PaymentTerms,
        string? Conditions);

    public sealed record Response(
        Guid Id,
        string Code,
        string TradeName,
        string LegalName,
        string? Kind,
        string? ContactName,
        string? ContactRole,
        string? Email,
        string? Phone,
        string? TaxId,
        bool CanBook,
        ContractResponse? Contract,
        QuotaResponse Quota);

    public sealed record Query : IQuery<Response>;

    public sealed class Validator : AbstractValidator<Query>;

    internal sealed class Handler(ApplicationDbContext context, IUserContext userContext, IDateTimeProvider dateTimeProvider)
        : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Partner? partner = await PartnerSpaceReads.CurrentPartnerAsync(context, userContext.UserId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.NotAPartner);
            }

            Contract? contract = await PartnerSpaceReads.ContractInForceAsync(context, partner.Id, dateTimeProvider.UtcNow, cancellationToken);
            QuotaResponse quota = await PartnerSpaceReads.QuotaAsync(context, partner.Id, contract, cancellationToken);

            return new Response(
                partner.Id,
                partner.Code,
                partner.TradeName ?? partner.LegalName,
                partner.LegalName,
                partner.Kind,
                partner.ContactName,
                partner.ContactRole,
                partner.ContactEmail,
                partner.Phone,
                partner.TaxId,
                partner.IsActive && contract is not null,
                contract is null
                    ? null
                    : new ContractResponse(
                        contract.Id,
                        contract.ContractNumber,
                        contract.EffectiveFromUtc,
                        contract.EffectiveToUtc,
                        contract.DiscountPercent,
                        contract.AnnualSeatQuota,
                        contract.CreditLimit,
                        PartnerSpaceVocabulary.Terms(contract.PaymentTerms),
                        contract.Conditions),
                quota);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("partner-space/me", async (IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PartnerSpace).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnerSpaceAccess));
        }
    }
}

public static class GetMyPartnerBookings
{
    public sealed record Response(
        Guid Id,
        string Reference,
        DateTimeOffset BookedAtUtc,
        Guid ActivityId,
        string ActivityTitle,
        Guid SessionId,
        DateTimeOffset SessionStartsAtUtc,
        int Seats,
        decimal GrossAmount,
        decimal DiscountPercent,
        decimal TotalAmount,
        string BillingStatus,
        string Status);

    public sealed record Query : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>;

    internal sealed class Handler(ApplicationDbContext context, IUserContext userContext)
        : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            Partner? partner = await PartnerSpaceReads.CurrentPartnerAsync(context, userContext.UserId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<IReadOnlyList<Response>>(PartnerSpaceErrors.NotAPartner);
            }

            var rows = await context.Bookings
                .AsNoTracking()
                .Where(b => b.PartnerId == partner.Id)
                .OrderByDescending(b => b.BookedAtUtc)
                .Select(b => new
                {
                    b.Id,
                    b.Reference,
                    b.BookedAtUtc,
                    b.ActivityInstance.ActivityId,
                    b.ActivityInstance.Activity.Title,
                    b.ActivityInstanceId,
                    b.ActivityInstance.StartsAtUtc,
                    b.Seats,
                    b.GrossAmount,
                    b.DiscountPercent,
                    b.TotalAmount,
                    b.BillingStatus,
                    b.Status
                })
                .ToListAsync(cancellationToken);

            return rows.Select(b => new Response(
                    b.Id,
                    b.Reference ?? b.Id.ToString("N")[..8].ToUpperInvariant(),
                    b.BookedAtUtc,
                    b.ActivityId,
                    b.Title,
                    b.ActivityInstanceId,
                    b.StartsAtUtc,
                    b.Seats,
                    b.GrossAmount,
                    b.DiscountPercent,
                    b.TotalAmount,
                    PartnerSpaceVocabulary.Billing(b.BillingStatus),
                    PartnerSpaceVocabulary.Status(b.Status)))
                .ToList();
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("partner-space/bookings", async (IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PartnerSpace).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnerSpaceAccess));
        }
    }
}

public static class GetMyPartnerInvoices
{
    public sealed record Response(
        Guid Id,
        string Number,
        string Period,
        decimal AmountExclTax,
        decimal VatRate,
        decimal AmountInclTax,
        DateOnly IssuedOn,
        DateOnly DueOn,
        string Status);

    public sealed record Query : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>;

    internal sealed class Handler(ApplicationDbContext context, IUserContext userContext, IDateTimeProvider dateTimeProvider)
        : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            Partner? partner = await PartnerSpaceReads.CurrentPartnerAsync(context, userContext.UserId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<IReadOnlyList<Response>>(PartnerSpaceErrors.NotAPartner);
            }

            var today = DateOnly.FromDateTime(dateTimeProvider.UtcNow);

            List<PartnerInvoice> invoices = await context.PartnerInvoices
                .AsNoTracking()
                .Where(i => i.PartnerId == partner.Id)
                .OrderByDescending(i => i.IssuedOn)
                .ToListAsync(cancellationToken);

            /* An issued invoice past its due date is shown as overdue without waiting for a batch job. */
            return invoices.Select(i => new Response(
                    i.Id,
                    i.Number,
                    i.Period,
                    i.AmountExclTax,
                    i.VatRate,
                    i.AmountInclTax,
                    i.IssuedOn,
                    i.DueOn,
                    PartnerSpaceVocabulary.Invoice(
                        i.Status == InvoiceStatus.Issued && i.DueOn < today ? InvoiceStatus.Overdue : i.Status)))
                .ToList();
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("partner-space/invoices", async (IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PartnerSpace).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnerSpaceAccess));
        }
    }
}

public static class GetPartnerQuote
{
    public sealed record Request(Guid ActivityId, int Seats);

    public sealed record Response(
        Guid ActivityId,
        string ActivityTitle,
        int Seats,
        decimal UnitPrice,
        decimal GrossAmount,
        decimal DiscountPercent,
        decimal Saving,
        decimal NetAmount,
        string? PaymentTerms,
        bool OnlinePayment);

    public sealed record Query(Guid ActivityId, int Seats) : IQuery<Response>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityId).NotEmpty();
            RuleFor(x => x.Seats).InclusiveBetween(1, 500);
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IUserContext userContext, IDateTimeProvider dateTimeProvider)
        : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Partner? partner = await PartnerSpaceReads.CurrentPartnerAsync(context, userContext.UserId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.NotAPartner);
            }

            Activity? activity = await context.Activities
                .AsNoTracking()
                .SingleOrDefaultAsync(a => a.Id == query.ActivityId && a.IsPublished, cancellationToken);
            if (activity is null)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.ActivityNotFound);
            }

            Contract? contract = await PartnerSpaceReads.ContractInForceAsync(context, partner.Id, dateTimeProvider.UtcNow, cancellationToken);
            decimal discount = contract?.DiscountPercent ?? 0m;
            decimal gross = activity.BasePrice * query.Seats;
            decimal saving = PartnerSpaceReads.Saving(gross, discount);

            return new Response(
                activity.Id,
                activity.Title,
                query.Seats,
                activity.BasePrice,
                gross,
                discount,
                saving,
                gross - saving,
                contract is null ? null : PartnerSpaceVocabulary.Terms(contract.PaymentTerms),
                false);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("partner-space/quote", async (Request request, IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(request.ActivityId, request.Seats), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PartnerSpace).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnerSpaceAccess));
        }
    }
}

public static class CreatePartnerBooking
{
    public sealed record Request(Guid ActivityId, Guid? SessionId, int Seats, string? ParticipantList, string? Note);

    public sealed record Response(
        Guid Id,
        string Reference,
        string Status,
        int Seats,
        decimal GrossAmount,
        decimal DiscountPercent,
        decimal TotalAmount,
        bool QuotaExceeded);

    public sealed record Command(Guid ActivityId, Guid? SessionId, int Seats, string? ParticipantList, string? Note) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityId).NotEmpty();
            RuleFor(x => x.Seats).InclusiveBetween(1, 500);
            RuleFor(x => x.ParticipantList).MaximumLength(4000);
            RuleFor(x => x.Note).MaximumLength(2000);
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IUserContext userContext, IDateTimeProvider dateTimeProvider)
        : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            DateTimeOffset now = dateTimeProvider.UtcNow;

            Partner? partner = await PartnerSpaceReads.CurrentPartnerAsync(context, userContext.UserId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.NotAPartner);
            }

            Contract? contract = await PartnerSpaceReads.ContractInForceAsync(context, partner.Id, now, cancellationToken);
            if (contract is null || !partner.IsActive)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.PartnerCannotBook);
            }

            if (command.SessionId is null)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.SessionRequired);
            }

            ActivityInstance? session = await context.ActivityInstances
                .Include(i => i.Activity)
                .SingleOrDefaultAsync(i => i.Id == command.SessionId.Value, cancellationToken);
            if (session is null || !session.Activity.IsPublished)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.SessionNotFound);
            }

            if (session.ActivityId != command.ActivityId)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.SessionNotFound);
            }

            if (session.IsCancelled || session.StartsAtUtc <= now)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.SessionNotBookable);
            }

            if (command.Seats > session.Capacity)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.GroupTooLarge);
            }

            int booked = await PartnerSpaceReads.BookedSeatsAsync(context, session.Id, cancellationToken);
            if (booked + command.Seats > session.Capacity)
            {
                return Result.Failure<Response>(PartnerSpaceErrors.NotEnoughPlaces);
            }

            /* Beyond the contractual quota the booking is still recorded, but waits for manual validation. */
            QuotaResponse quota = await PartnerSpaceReads.QuotaAsync(context, partner.Id, contract, cancellationToken);
            bool quotaExceeded = quota.Total > 0 && quota.Used + command.Seats > quota.Total;

            decimal gross = session.Activity.BasePrice * command.Seats;
            decimal saving = PartnerSpaceReads.Saving(gross, contract.DiscountPercent);

            var booking = new Booking
            {
                Id = Guid.NewGuid(),
                ActivityInstanceId = session.Id,
                ActivityInstance = session,
                PartnerId = partner.Id,
                Seats = command.Seats,
                Status = quotaExceeded ? BookingStatus.Draft : BookingStatus.Confirmed,
                BookedAtUtc = now,
                Reference = NewReference(now),
                GrossAmount = gross,
                DiscountPercent = contract.DiscountPercent,
                TotalAmount = gross - saving,
                BillingStatus = BillingStatus.ToInvoice,
                Currency = session.Activity.Currency,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(new
                {
                    channel = "partner-portal",
                    bookedByUserId = userContext.UserId,
                    contractId = contract.Id,
                    participantList = command.ParticipantList,
                    note = command.Note,
                    quotaExceeded
                }))
            };

            context.Bookings.Add(booking);
            await context.SaveChangesAsync(cancellationToken);

            return new Response(
                booking.Id,
                booking.Reference,
                PartnerSpaceVocabulary.Status(booking.Status),
                booking.Seats,
                booking.GrossAmount,
                booking.DiscountPercent,
                booking.TotalAmount,
                quotaExceeded);
        }

        private static string NewReference(DateTimeOffset now) =>
            $"PA-{now:yyMMdd}-{RandomNumberGenerator.GetHexString(4)}";
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("partner-space/bookings", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.ActivityId, request.SessionId, request.Seats, request.ParticipantList, request.Note);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PartnerSpace).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnerSpaceAccess));
        }
    }
}
