using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.Scheduling;

#pragma warning disable IDE0011

public static class CreateCalendarResource
{
    public sealed class Request
    {
        public required string Name { get; set; }
        public int Type { get; set; }
        public string? TimeZoneId { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(string Name, CalendarResourceType Type, string? TimeZoneId, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Name).NotEmpty().MaximumLength(256);
            RuleFor(x => x.Type).IsInEnum();
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            var entity = new CalendarResource
            {
                Id = Guid.NewGuid(),
                Name = command.Name,
                Type = command.Type,
                TimeZoneId = command.TimeZoneId,
                IsActive = true,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.CalendarResources.Add(entity);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("calendar-resources", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.Name, (CalendarResourceType)request.Type, request.TimeZoneId, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarCreateResource));
        }
    }
}

public static class GetCalendarResources
{
    public sealed class Request { public bool? IsActive { get; set; } }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public CalendarResourceType Type { get; set; }
        public bool IsActive { get; set; }
    }

    public sealed record Query(bool? IsActive) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query> { public Validator() { } }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<CalendarResource> source = context.CalendarResources.AsNoTracking();
            if (query.IsActive.HasValue)
            {
                source = source.Where(x => x.IsActive == query.IsActive.Value);
            }

            List<Response> items = await source
                .OrderBy(x => x.Name)
                .Select(x => new Response { Id = x.Id, Name = x.Name, Type = x.Type, IsActive = x.IsActive })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("calendar-resources", async (bool? isActive, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(isActive), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarGetResources));
        }
    }
}

public static class CreateCalendarEvent
{
    public sealed class Request
    {
        public Guid CalendarResourceId { get; set; }
        public required string Subject { get; set; }
        public DateTimeOffset StartsAtUtc { get; set; }
        public DateTimeOffset EndsAtUtc { get; set; }
        public string? ExternalReference { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid CalendarResourceId, string Subject, DateTimeOffset StartsAtUtc, DateTimeOffset EndsAtUtc, string? ExternalReference, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.CalendarResourceId).NotEmpty();
            RuleFor(x => x.Subject).NotEmpty().MaximumLength(256);
            RuleFor(x => x.EndsAtUtc).GreaterThan(x => x.StartsAtUtc);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool exists = await context.CalendarResources.AnyAsync(x => x.Id == command.CalendarResourceId, cancellationToken);
            if (!exists)
            {
                return Result.Failure<Response>(SchedulingErrors.CalendarResourceNotFound(command.CalendarResourceId));
            }

            var entity = new CalendarEvent
            {
                Id = Guid.NewGuid(),
                CalendarResourceId = command.CalendarResourceId,
                CalendarResource = null!,
                Subject = command.Subject,
                StartsAtUtc = command.StartsAtUtc,
                EndsAtUtc = command.EndsAtUtc,
                ExternalReference = command.ExternalReference,
                Status = CalendarEventStatus.Planned,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.CalendarEvents.Add(entity);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id };
        }

#pragma warning restore IDE0011
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("calendar-events", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.CalendarResourceId, request.Subject, request.StartsAtUtc, request.EndsAtUtc, request.ExternalReference, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarCreateEvent));
        }
    }
}

public static class GetCalendarEvents
{
    public sealed class Request
    {
        public Guid? CalendarResourceId { get; set; }
        public CalendarEventStatus? Status { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid CalendarResourceId { get; set; }
        public string Subject { get; set; }
        public DateTimeOffset StartsAtUtc { get; set; }
        public DateTimeOffset EndsAtUtc { get; set; }
        public CalendarEventStatus Status { get; set; }
    }

    public sealed record Query(Guid? CalendarResourceId, CalendarEventStatus? Status) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query> { public Validator() { } }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<CalendarEvent> source = context.CalendarEvents.AsNoTracking();

            if (query.CalendarResourceId.HasValue)
            {
                source = source.Where(x => x.CalendarResourceId == query.CalendarResourceId.Value);
            }

            if (query.Status.HasValue)
            {
                source = source.Where(x => x.Status == query.Status.Value);
            }

            List<Response> items = await source
                .OrderBy(x => x.StartsAtUtc)
                .Select(x => new Response
                {
                    Id = x.Id,
                    CalendarResourceId = x.CalendarResourceId,
                    Subject = x.Subject,
                    StartsAtUtc = x.StartsAtUtc,
                    EndsAtUtc = x.EndsAtUtc,
                    Status = x.Status
                })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("calendar-events", async (Guid? calendarResourceId, CalendarEventStatus? status, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(calendarResourceId, status), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarGetEvents));
        }
    }
}

public static class ActivateCalendarResource
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public bool IsActive { get; set; } }
    public sealed record Command(Guid CalendarResourceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.CalendarResourceId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            CalendarResource? resource = await context.CalendarResources.SingleOrDefaultAsync(x => x.Id == command.CalendarResourceId, cancellationToken);
            if (resource is null)
            {
                return Result.Failure<Response>(SchedulingErrors.CalendarResourceNotFound(command.CalendarResourceId));
            }

            resource.IsActive = true;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id, IsActive = resource.IsActive };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("calendar-resources/{id:guid}/activate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarActivateResource));
        }
    }
}

public static class DeactivateCalendarResource
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public bool IsActive { get; set; } }
    public sealed record Command(Guid CalendarResourceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.CalendarResourceId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            CalendarResource? resource = await context.CalendarResources.SingleOrDefaultAsync(x => x.Id == command.CalendarResourceId, cancellationToken);
            if (resource is null)
            {
                return Result.Failure<Response>(SchedulingErrors.CalendarResourceNotFound(command.CalendarResourceId));
            }

            resource.IsActive = false;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id, IsActive = resource.IsActive };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("calendar-resources/{id:guid}/deactivate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarDeactivateResource));
        }
    }
}

public static class CancelCalendarEvent
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public CalendarEventStatus Status { get; set; } }
    public sealed record Command(Guid CalendarEventId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.CalendarEventId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            CalendarEvent? calendarEvent = await context.CalendarEvents.SingleOrDefaultAsync(x => x.Id == command.CalendarEventId, cancellationToken);
            if (calendarEvent is null)
            {
                return Result.Failure<Response>(SchedulingErrors.CalendarEventNotFound(command.CalendarEventId));
            }

            calendarEvent.Status = CalendarEventStatus.Cancelled;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = calendarEvent.Id, Status = calendarEvent.Status };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("calendar-events/{id:guid}/cancel", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarCancelEvent));
        }
    }
}

public static class RescheduleCalendarEvent
{
    public sealed class Request
    {
        public DateTimeOffset StartsAtUtc { get; set; }
        public DateTimeOffset EndsAtUtc { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public DateTimeOffset StartsAtUtc { get; set; }
        public DateTimeOffset EndsAtUtc { get; set; }
    }

    public sealed record Command(Guid CalendarEventId, DateTimeOffset StartsAtUtc, DateTimeOffset EndsAtUtc) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.CalendarEventId).NotEmpty();
            RuleFor(x => x.EndsAtUtc).GreaterThan(x => x.StartsAtUtc);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            CalendarEvent? calendarEvent = await context.CalendarEvents.SingleOrDefaultAsync(x => x.Id == command.CalendarEventId, cancellationToken);
            if (calendarEvent is null)
            {
                return Result.Failure<Response>(SchedulingErrors.CalendarEventNotFound(command.CalendarEventId));
            }

            calendarEvent.StartsAtUtc = command.StartsAtUtc;
            calendarEvent.EndsAtUtc = command.EndsAtUtc;
            calendarEvent.Status = CalendarEventStatus.Confirmed;

            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = calendarEvent.Id, StartsAtUtc = calendarEvent.StartsAtUtc, EndsAtUtc = calendarEvent.EndsAtUtc };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("calendar-events/{id:guid}/reschedule", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, request.StartsAtUtc, request.EndsAtUtc), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Calendar).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.CalendarRescheduleEvent));
        }
    }
}
