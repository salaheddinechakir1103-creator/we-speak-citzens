using HouseOfOrality.Common;
using HouseOfOrality.Database;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Partnerships;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.PartnerSpace;

public static class PartnerSpaceErrors
{
    public static readonly Error NotAPartner = Error.Problem(
        "PartnerSpace.NotAPartner", "This space is reserved to partner accounts.");

    public static readonly Error PartnerCannotBook = Error.Problem(
        "PartnerSpace.PartnerCannotBook", "The partner has no contract in force.");

    public static readonly Error ActivityNotFound = Error.NotFound(
        "PartnerSpace.ActivityNotFound", "The activity is not published.");

    public static readonly Error SessionRequired = Error.Problem(
        "PartnerSpace.SessionRequired", "A session must be chosen.");

    public static readonly Error SessionNotFound = Error.NotFound(
        "PartnerSpace.SessionNotFound", "The session does not exist for this activity.");

    public static readonly Error SessionNotBookable = Error.Problem(
        "PartnerSpace.SessionNotBookable", "The session is past or cancelled.");

    public static readonly Error GroupTooLarge = Error.Problem(
        "PartnerSpace.GroupTooLarge", "The group exceeds the session capacity.");

    public static readonly Error NotEnoughPlaces = Error.Conflict(
        "PartnerSpace.NotEnoughPlaces", "Not enough places left on this session.");
}

/// <summary>Quota consumption of a partner on its contract in force.</summary>
public sealed record QuotaResponse(int Total, int Used, int Remaining, int Percentage, bool Exhausted)
{
    public static readonly QuotaResponse None = new(0, 0, 0, 0, false);

    public static QuotaResponse From(int total, int used)
    {
        if (total <= 0)
        {
            return new QuotaResponse(0, used, 0, 0, false);
        }

        int remaining = Math.Max(0, total - used);
        int percentage = (int)Math.Min(100, Math.Round(used * 100m / total));
        return new QuotaResponse(total, used, remaining, percentage, used >= total);
    }
}

/// <summary>
/// Shared reads of the partner portal. The partner is always resolved from the
/// connected account, never from a request parameter.
/// </summary>
internal static class PartnerSpaceReads
{
    public static async Task<Partner?> CurrentPartnerAsync(
        ApplicationDbContext context, Guid userId, CancellationToken cancellationToken)
    {
        Guid? partnerId = await context.Users
            .AsNoTracking()
            .Where(u => u.Id == userId)
            .Select(u => u.PartnerId)
            .SingleOrDefaultAsync(cancellationToken);

        if (partnerId is null)
        {
            return null;
        }

        return await context.Partners
            .AsNoTracking()
            .SingleOrDefaultAsync(p => p.Id == partnerId.Value, cancellationToken);
    }

    /// <summary>The active contract whose period covers <paramref name="nowUtc"/>, most recent first.</summary>
    public static Task<Contract?> ContractInForceAsync(
        ApplicationDbContext context, Guid partnerId, DateTimeOffset nowUtc, CancellationToken cancellationToken) =>
        context.Contracts
            .AsNoTracking()
            .Where(c => c.PartnerId == partnerId
                        && c.Status == ContractStatus.Active
                        && c.EffectiveFromUtc <= nowUtc
                        && (c.EffectiveToUtc == null || c.EffectiveToUtc >= nowUtc))
            .OrderByDescending(c => c.EffectiveFromUtc)
            .FirstOrDefaultAsync(cancellationToken);

    public static async Task<QuotaResponse> QuotaAsync(
        ApplicationDbContext context, Guid partnerId, Contract? contract, CancellationToken cancellationToken)
    {
        if (contract is null)
        {
            return QuotaResponse.None;
        }

        int used = await context.Bookings
            .Where(b => b.PartnerId == partnerId
                        && b.Status != BookingStatus.Cancelled
                        && b.BookedAtUtc >= contract.EffectiveFromUtc)
            .SumAsync(b => (int?)b.Seats, cancellationToken) ?? 0;

        return QuotaResponse.From(contract.AnnualSeatQuota, used);
    }

    public static Task<int> BookedSeatsAsync(
        ApplicationDbContext context, Guid activityInstanceId, CancellationToken cancellationToken) =>
        context.Bookings
            .Where(b => b.ActivityInstanceId == activityInstanceId && b.Status != BookingStatus.Cancelled)
            .SumAsync(b => (int?)b.Seats ?? 0, cancellationToken);

    public static decimal Saving(decimal gross, decimal discountPercent) =>
        Math.Round(gross * discountPercent / 100m, 2, MidpointRounding.AwayFromZero);
}

/// <summary>The front reads closed values as camelCase strings.</summary>
internal static class PartnerSpaceVocabulary
{
    public static string Status(BookingStatus status) => status switch
    {
        BookingStatus.Draft => "pending",
        BookingStatus.Confirmed => "confirmed",
        BookingStatus.Cancelled => "cancelled",
        BookingStatus.Completed => "completed",
        _ => "pending"
    };

    public static string Billing(BillingStatus status) => status switch
    {
        BillingStatus.Invoiced => "invoiced",
        BillingStatus.Settled => "settled",
        _ => "toInvoice"
    };

    public static string Invoice(InvoiceStatus status) => status switch
    {
        InvoiceStatus.Paid => "paid",
        InvoiceStatus.Overdue => "overdue",
        _ => "issued"
    };

    public static string Terms(PaymentTerms terms) => terms switch
    {
        PaymentTerms.MonthlyInvoice => "monthlyInvoice",
        PaymentTerms.AdvanceTransfer => "advanceTransfer",
        _ => "invoice30Days"
    };
}
