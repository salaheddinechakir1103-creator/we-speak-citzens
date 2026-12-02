using FluentValidation;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Bookings;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.PartnerSpace;

/// <summary>A published activity with its upcoming sessions, as the public site and the partner portal show it.</summary>
public sealed record PublishedActivityResponse(
    Guid Id,
    string Title,
    string? Summary,
    string TypeName,
    int DurationMinutes,
    decimal BasePrice,
    string Currency,
    IReadOnlyList<PublishedSessionResponse> Sessions);

public sealed record PublishedSessionResponse(Guid Id, DateTimeOffset StartsAtUtc, int Capacity, int RemainingSeats);

internal static class PublishedCatalogue
{
    public static async Task<List<PublishedActivityResponse>> LoadAsync(
        ApplicationDbContext context, DateTimeOffset nowUtc, Guid? activityId, CancellationToken cancellationToken)
    {
        IQueryable<Activity> source = context.Activities.AsNoTracking().Where(a => a.IsPublished);
        if (activityId.HasValue)
        {
            source = source.Where(a => a.Id == activityId.Value);
        }

        var rows = await source
            .OrderBy(a => a.Title)
            .Select(a => new
            {
                a.Id,
                a.Title,
                a.Summary,
                TypeName = a.ActivityType.Name,
                a.DefaultDuration,
                a.BasePrice,
                a.Currency,
                Sessions = a.Instances
                    .Where(i => !i.IsCancelled && i.StartsAtUtc > nowUtc)
                    .OrderBy(i => i.StartsAtUtc)
                    .Select(i => new
                    {
                        i.Id,
                        i.StartsAtUtc,
                        i.Capacity,
                        Booked = i.Bookings.Where(b => b.Status != BookingStatus.Cancelled).Sum(b => (int?)b.Seats) ?? 0
                    })
                    .ToList()
            })
            .ToListAsync(cancellationToken);

        return rows.Select(a => new PublishedActivityResponse(
                a.Id,
                a.Title,
                a.Summary,
                a.TypeName,
                (int)a.DefaultDuration.TotalMinutes,
                a.BasePrice,
                a.Currency,
                a.Sessions
                    .Select(s => new PublishedSessionResponse(s.Id, s.StartsAtUtc, s.Capacity, Math.Max(0, s.Capacity - s.Booked)))
                    .ToList()))
            .ToList();
    }
}

public static class GetPublishedActivities
{
    public sealed record Query : IQuery<IReadOnlyList<PublishedActivityResponse>>;

    public sealed class Validator : AbstractValidator<Query>;

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider)
        : IQueryHandler<Query, IReadOnlyList<PublishedActivityResponse>>
    {
        public async Task<Result<IReadOnlyList<PublishedActivityResponse>>> Handle(Query query, CancellationToken cancellationToken) =>
            await PublishedCatalogue.LoadAsync(context, dateTimeProvider.UtcNow, null, cancellationToken);
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("published-activities", async (IQueryHandler<Query, IReadOnlyList<PublishedActivityResponse>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<PublishedActivityResponse>> result = await handler.Handle(new Query(), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PublishedCatalogue).AllowAnonymous();
        }
    }
}

public static class GetPublishedActivityById
{
    public sealed record Query(Guid ActivityId) : IQuery<PublishedActivityResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.ActivityId).NotEmpty();
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider)
        : IQueryHandler<Query, PublishedActivityResponse>
    {
        public async Task<Result<PublishedActivityResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            List<PublishedActivityResponse> found =
                await PublishedCatalogue.LoadAsync(context, dateTimeProvider.UtcNow, query.ActivityId, cancellationToken);

            return found.Count == 0
                ? Result.Failure<PublishedActivityResponse>(PartnerSpaceErrors.ActivityNotFound)
                : found[0];
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("published-activities/{id:guid}", async (Guid id, IQueryHandler<Query, PublishedActivityResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<PublishedActivityResponse> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.PublishedCatalogue).AllowAnonymous();
        }
    }
}
