using System.Globalization;
using FluentValidation;
using HouseOfOrality.Authorization;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Shop;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.Charts;

/* ============================================================================
   Module 4 — extraction and preparation of the charts.

   The back-end extracts and normalises; React only draws. Every chart is
   returned in the format agreed at the launch workshop:

       { "type": "bar", "labels": [...], "datasets": [{ "label": ..., "data": [...] }] }

   so the chart library on the front can change without touching the API.
   ========================================================================== */
public sealed record ChartDataset(string Label, IReadOnlyList<decimal> Data);

public sealed record ChartResponse(string Type, string Title, IReadOnlyList<string> Labels, IReadOnlyList<ChartDataset> Datasets);

internal static class ChartMonths
{
    private static readonly CultureInfo French = CultureInfo.GetCultureInfo("fr-FR");

    /// <summary>The first day of each of the last <paramref name="count"/> months, oldest first.</summary>
    public static List<DateTimeOffset> Last(int count, DateTimeOffset now)
    {
        var current = new DateTimeOffset(now.Year, now.Month, 1, 0, 0, 0, TimeSpan.Zero);
        return Enumerable.Range(0, count).Select(i => current.AddMonths(i - count + 1)).ToList();
    }

    public static string Label(DateTimeOffset month)
    {
        string name = French.DateTimeFormat.GetAbbreviatedMonthName(month.Month);
        return string.Concat(name[..1].ToUpper(French), name[1..]);
    }

    public static int Index(List<DateTimeOffset> months, DateTimeOffset at)
    {
        DateTimeOffset utc = at.ToUniversalTime();
        return months.FindIndex(m => m.Year == utc.Year && m.Month == utc.Month);
    }
}

/* ---------------------------------------------------- revenue, per public */
public static class GetRevenueChart
{
    public sealed record Query(int Months) : IQuery<ChartResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.Months).InclusiveBetween(1, 24);
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider clock) : IQueryHandler<Query, ChartResponse>
    {
        public async Task<Result<ChartResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            List<DateTimeOffset> months = ChartMonths.Last(query.Months, clock.UtcNow);
            DateTimeOffset from = months[0];

            var rows = await context.Bookings
                .AsNoTracking()
                .Where(b => b.BookedAtUtc >= from && b.Status != BookingStatus.Cancelled)
                .Select(b => new { b.BookedAtUtc, b.TotalAmount, Partner = b.PartnerId != null })
                .ToListAsync(cancellationToken);

            decimal[] individuals = new decimal[months.Count];
            decimal[] partners = new decimal[months.Count];
            foreach (var row in rows)
            {
                int i = ChartMonths.Index(months, row.BookedAtUtc);
                if (i < 0)
                {
                    continue;
                }

                if (row.Partner)
                {
                    partners[i] += row.TotalAmount;
                }
                else
                {
                    individuals[i] += row.TotalAmount;
                }
            }

            return new ChartResponse("bar", "Recettes des ateliers (MAD)",
                months.Select(ChartMonths.Label).ToList(),
                [new ChartDataset("Clients — payé en ligne", individuals), new ChartDataset("Partenaires — facturé", partners)]);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("charts/revenue", async (int? months, IQueryHandler<Query, ChartResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<ChartResponse> result = await handler.Handle(new Query(months ?? 7), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Charts).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ChartsGet));
        }
    }
}

/* --------------------------------------------- bookings and seats per month */
public static class GetBookingsChart
{
    public sealed record Query(int Months) : IQuery<ChartResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.Months).InclusiveBetween(1, 24);
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider clock) : IQueryHandler<Query, ChartResponse>
    {
        public async Task<Result<ChartResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            List<DateTimeOffset> months = ChartMonths.Last(query.Months, clock.UtcNow);
            DateTimeOffset from = months[0];

            var rows = await context.Bookings
                .AsNoTracking()
                .Where(b => b.BookedAtUtc >= from && b.Status != BookingStatus.Cancelled)
                .Select(b => new { b.BookedAtUtc, b.Seats })
                .ToListAsync(cancellationToken);

            decimal[] bookings = new decimal[months.Count];
            decimal[] seats = new decimal[months.Count];
            foreach (var row in rows)
            {
                int i = ChartMonths.Index(months, row.BookedAtUtc);
                if (i >= 0)
                {
                    bookings[i]++;
                    seats[i] += row.Seats;
                }
            }

            return new ChartResponse("line", "Réservations par mois",
                months.Select(ChartMonths.Label).ToList(),
                [new ChartDataset("Places réservées", seats), new ChartDataset("Réservations", bookings)]);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("charts/bookings", async (int? months, IQueryHandler<Query, ChartResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<ChartResponse> result = await handler.Handle(new Query(months ?? 7), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Charts).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ChartsGet));
        }
    }
}

/* ----------------------------------------------------- shop sales per month */
public static class GetShopSalesChart
{
    public sealed record Query(int Months) : IQuery<ChartResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.Months).InclusiveBetween(1, 24);
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider clock) : IQueryHandler<Query, ChartResponse>
    {
        public async Task<Result<ChartResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            List<DateTimeOffset> months = ChartMonths.Last(query.Months, clock.UtcNow);
            DateTimeOffset from = months[0];

            var rows = await context.ShopOrders
                .AsNoTracking()
                .Where(o => o.PlacedAtUtc >= from && o.Status != OrderStatus.Cancelled)
                .Select(o => new { o.PlacedAtUtc, o.Total })
                .ToListAsync(cancellationToken);

            decimal[] sales = new decimal[months.Count];
            decimal[] orders = new decimal[months.Count];
            foreach (var row in rows)
            {
                int i = ChartMonths.Index(months, row.PlacedAtUtc);
                if (i >= 0)
                {
                    sales[i] += row.Total;
                    orders[i]++;
                }
            }

            return new ChartResponse("bar", "Ventes de la boutique",
                months.Select(ChartMonths.Label).ToList(),
                [new ChartDataset("Chiffre d'affaires (MAD)", sales), new ChartDataset("Commandes", orders)]);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("charts/shop-sales", async (int? months, IQueryHandler<Query, ChartResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<ChartResponse> result = await handler.Handle(new Query(months ?? 7), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Charts).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ChartsGet));
        }
    }
}

/* ============================================================================
   Public charts, for the website: nothing personal or financial in them.
   ========================================================================== */
public static class GetPopularActivitiesChart
{
    public sealed record Query(int Top) : IQuery<ChartResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.Top).InclusiveBetween(1, 20);
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, ChartResponse>
    {
        public async Task<Result<ChartResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            var rows = await context.Bookings
                .AsNoTracking()
                .Where(b => b.Status != BookingStatus.Cancelled && b.ActivityInstance.Activity.IsPublished)
                .GroupBy(b => b.ActivityInstance.Activity.Title)
                .Select(g => new { Title = g.Key, Seats = g.Sum(b => b.Seats) })
                .OrderByDescending(x => x.Seats)
                .Take(query.Top)
                .ToListAsync(cancellationToken);

            return new ChartResponse("bar", "Ateliers les plus demandés",
                rows.Select(r => r.Title).ToList(),
                [new ChartDataset("Participants", rows.Select(r => (decimal)r.Seats).ToList())]);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("charts/public/popular-activities", async (int? top, IQueryHandler<Query, ChartResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<ChartResponse> result = await handler.Handle(new Query(top ?? 6), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Charts).AllowAnonymous();
        }
    }
}

public static class GetOccupancyChart
{
    public sealed record Query(int Take) : IQuery<ChartResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.Take).InclusiveBetween(1, 30);
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider clock) : IQueryHandler<Query, ChartResponse>
    {
        public async Task<Result<ChartResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            DateTimeOffset now = clock.UtcNow;
            var sessions = await context.ActivityInstances
                .AsNoTracking()
                .Where(i => !i.IsCancelled && i.StartsAtUtc > now && i.Activity.IsPublished)
                .OrderBy(i => i.StartsAtUtc)
                .Take(query.Take)
                .Select(i => new
                {
                    i.Activity.Title,
                    i.StartsAtUtc,
                    i.Capacity,
                    Booked = i.Bookings.Where(b => b.Status != BookingStatus.Cancelled).Sum(b => (int?)b.Seats) ?? 0
                })
                .ToListAsync(cancellationToken);

            var french = CultureInfo.GetCultureInfo("fr-FR");
            return new ChartResponse("bar", "Remplissage des prochaines séances (%)",
                sessions.Select(s => $"{s.Title} · {s.StartsAtUtc.ToString("d MMM", french)}").ToList(),
                [new ChartDataset("Taux de remplissage",
                    sessions.Select(s => s.Capacity == 0 ? 0m : Math.Min(100m, Math.Round(100m * s.Booked / s.Capacity, 1))).ToList())]);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("charts/public/occupancy", async (int? take, IQueryHandler<Query, ChartResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<ChartResponse> result = await handler.Handle(new Query(take ?? 8), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Charts).AllowAnonymous();
        }
    }
}
