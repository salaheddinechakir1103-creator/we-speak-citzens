using FluentValidation;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.System;

public static class GetAuditLogs
{
    public sealed class Request
    {
        public string? EntityName { get; set; }
        public string? EntityId { get; set; }
        public DateTimeOffset? FromUtc { get; set; }
        public DateTimeOffset? ToUtc { get; set; }
        public int Page { get; set; } = 1;
        public int PageSize { get; set; } = 25;
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public DateTimeOffset OccurredAtUtc { get; set; }
        public string Action { get; set; }
        public string EntityName { get; set; }
        public string EntityId { get; set; }
        public string? UserId { get; set; }
        public string? CorrelationId { get; set; }
    }

    public sealed record Query(string? EntityName, string? EntityId, DateTimeOffset? FromUtc, DateTimeOffset? ToUtc, int Page, int PageSize) : IQuery<PagedList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator()
        {
            RuleFor(x => x.Page).GreaterThan(0);
            RuleFor(x => x.PageSize).InclusiveBetween(1, 200);
            RuleFor(x => x).Must(x => !x.FromUtc.HasValue || !x.ToUtc.HasValue || x.FromUtc <= x.ToUtc)
                .WithMessage(AuditErrors.InvalidDateRange.Description);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, PagedList<Response>>
    {
        public async Task<Result<PagedList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            if (query.FromUtc.HasValue && query.ToUtc.HasValue && query.FromUtc > query.ToUtc)
            {
                return Result.Failure<PagedList<Response>>(AuditErrors.InvalidDateRange);
            }

            IQueryable<AuditLog> source = context.AuditLogs.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(query.EntityName))
            {
                source = source.Where(x => x.EntityName == query.EntityName);
            }

            if (!string.IsNullOrWhiteSpace(query.EntityId))
            {
                source = source.Where(x => x.EntityId == query.EntityId);
            }

            if (query.FromUtc.HasValue)
            {
                source = source.Where(x => x.OccurredAtUtc >= query.FromUtc.Value);
            }

            if (query.ToUtc.HasValue)
            {
                source = source.Where(x => x.OccurredAtUtc <= query.ToUtc.Value);
            }

            IQueryable<Response> projection = source
                .OrderByDescending(x => x.OccurredAtUtc)
                .Select(x => new Response
                {
                    Id = x.Id,
                    OccurredAtUtc = x.OccurredAtUtc,
                    Action = x.Action,
                    EntityName = x.EntityName,
                    EntityId = x.EntityId,
                    UserId = x.UserId,
                    CorrelationId = x.CorrelationId
                });

            PagedList<Response> result = await PagedList<Response>.CreateAsync(projection, query.Page, query.PageSize, cancellationToken);
            return result;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("audit-logs", async (
                string? entityName,
                string? entityId,
                DateTimeOffset? fromUtc,
                DateTimeOffset? toUtc,
                int? page,
                int? pageSize,
                IQueryHandler<Query, PagedList<Response>> handler,
                CancellationToken cancellationToken) =>
            {
                var query = new Query(entityName, entityId, fromUtc, toUtc, page ?? 1, pageSize ?? 25);
                Result<PagedList<Response>> result = await handler.Handle(query, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Audit).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.AuditGetLogs));
        }
    }
}
