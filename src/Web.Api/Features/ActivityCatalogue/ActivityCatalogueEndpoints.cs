using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.ActivityCatalogue;

#pragma warning disable IDE0011

public static class CreateActivityType
{
    public sealed class Request
    {
        public required string Code { get; set; }
        public required string Name { get; set; }
        public string? Description { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
    }

    public sealed record Command(string Code, string Name, string? Description, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Code).NotEmpty().MaximumLength(64);
            RuleFor(x => x.Name).NotEmpty().MaximumLength(256);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            var entity = new ActivityType
            {
                Id = Guid.NewGuid(),
                Code = command.Code,
                Name = command.Name,
                Description = command.Description,
                CreatedAtUtc = DateTimeOffset.UtcNow,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.ActivityTypes.Add(entity);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("activity-types", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.Code, request.Name, request.Description, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesCreateType));
        }
    }
}

public static class GetActivityTypes
{
    public sealed class Request
    {
        public bool? IsActive { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public string Code { get; set; }
        public string Name { get; set; }
        public bool IsActive { get; set; }
    }

    public sealed record Query(bool? IsActive) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() { }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<ActivityType> source = context.ActivityTypes.AsNoTracking();
            if (query.IsActive.HasValue)
            {
                source = source.Where(x => x.IsActive == query.IsActive.Value);
            }

            List<Response> items = await source
                .OrderBy(x => x.Name)
                .Select(x => new Response { Id = x.Id, Code = x.Code, Name = x.Name, IsActive = x.IsActive })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("activity-types", async (bool? isActive, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(isActive), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesGetTypes));
        }
    }
}

public static class CreateActivity
{
    public sealed class Request
    {
        public Guid ActivityTypeId { get; set; }
        public required string Slug { get; set; }
        public required string Title { get; set; }
        public string? Summary { get; set; }
        public int DefaultDurationMinutes { get; set; }
        public decimal BasePrice { get; set; }
        public required string Currency { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
    }

    public sealed record Command(Guid ActivityTypeId, string Slug, string Title, string? Summary, int DefaultDurationMinutes, decimal BasePrice, string Currency, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityTypeId).NotEmpty();
            RuleFor(x => x.Slug).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Title).NotEmpty().MaximumLength(256);
            RuleFor(x => x.Currency).NotEmpty().Length(3);
            RuleFor(x => x.DefaultDurationMinutes).GreaterThan(0);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool exists = await context.ActivityTypes.AnyAsync(x => x.Id == command.ActivityTypeId, cancellationToken);
            if (!exists)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityTypeNotFound(command.ActivityTypeId));
            }

            var entity = new Activity
            {
                Id = Guid.NewGuid(),
                ActivityTypeId = command.ActivityTypeId,
                ActivityType = null!,
                Slug = command.Slug,
                Title = command.Title,
                Summary = command.Summary,
                DefaultDuration = TimeSpan.FromMinutes(command.DefaultDurationMinutes),
                BasePrice = command.BasePrice,
                Currency = command.Currency,
                CreatedAtUtc = DateTimeOffset.UtcNow,
                IsPublished = false,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.Activities.Add(entity);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("activities", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.ActivityTypeId, request.Slug, request.Title, request.Summary, request.DefaultDurationMinutes, request.BasePrice, request.Currency, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesCreate));
        }
    }
}

public static class GetActivities
{
    public sealed class Request
    {
        public Guid? ActivityTypeId { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid ActivityTypeId { get; set; }
        public string Slug { get; set; }
        public string Title { get; set; }
        public bool IsPublished { get; set; }
        public decimal BasePrice { get; set; }
        public string Currency { get; set; }
    }

    public sealed record Query(Guid? ActivityTypeId) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() { }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<Activity> source = context.Activities.AsNoTracking();
            if (query.ActivityTypeId.HasValue)
            {
                source = source.Where(x => x.ActivityTypeId == query.ActivityTypeId.Value);
            }

            List<Response> items = await source
                .OrderBy(x => x.Title)
                .Select(x => new Response
                {
                    Id = x.Id,
                    ActivityTypeId = x.ActivityTypeId,
                    Slug = x.Slug,
                    Title = x.Title,
                    IsPublished = x.IsPublished,
                    BasePrice = x.BasePrice,
                    Currency = x.Currency
                })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("activities", async (Guid? activityTypeId, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(activityTypeId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesGet));
        }
    }
}

public static class CreateActivityInstance
{
    public sealed class Request
    {
        public required string Name { get; set; }
        public DateTimeOffset StartsAtUtc { get; set; }
        public DateTimeOffset EndsAtUtc { get; set; }
        public int Capacity { get; set; }
        public Guid? CalendarEventId { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
    }

    public sealed record Command(Guid ActivityId, string Name, DateTimeOffset StartsAtUtc, DateTimeOffset EndsAtUtc, int Capacity, Guid? CalendarEventId, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityId).NotEmpty();
            RuleFor(x => x.Name).NotEmpty().MaximumLength(256);
            RuleFor(x => x.Capacity).GreaterThan(0);
            RuleFor(x => x.EndsAtUtc).GreaterThan(x => x.StartsAtUtc);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool exists = await context.Activities.AnyAsync(x => x.Id == command.ActivityId, cancellationToken);
            if (!exists)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityNotFound(command.ActivityId));
            }

            var entity = new ActivityInstance
            {
                Id = Guid.NewGuid(),
                ActivityId = command.ActivityId,
                Activity = null!,
                Name = command.Name,
                StartsAtUtc = command.StartsAtUtc,
                EndsAtUtc = command.EndsAtUtc,
                Capacity = command.Capacity,
                CalendarEventId = command.CalendarEventId,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.ActivityInstances.Add(entity);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id };
        }

#pragma warning restore IDE0011
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("activities/{id:guid}/instances", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(id, request.Name, request.StartsAtUtc, request.EndsAtUtc, request.Capacity, request.CalendarEventId, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesCreateInstance));
        }
    }
}

public static class GetActivityInstances
{
    public sealed class Request
    {
        public bool? IsCancelled { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public string Name { get; set; }
        public DateTimeOffset StartsAtUtc { get; set; }
        public DateTimeOffset EndsAtUtc { get; set; }
        public int Capacity { get; set; }
        public bool IsCancelled { get; set; }
    }

    public sealed record Query(Guid ActivityId, bool? IsCancelled) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityId).NotEmpty();
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            bool exists = await context.Activities.AnyAsync(x => x.Id == query.ActivityId, cancellationToken);
            if (!exists)
            {
                return Result.Failure<IReadOnlyList<Response>>(ActivityCatalogueErrors.ActivityNotFound(query.ActivityId));
            }

            IQueryable<ActivityInstance> source = context.ActivityInstances
                .AsNoTracking()
                .Where(x => x.ActivityId == query.ActivityId);

            if (query.IsCancelled.HasValue)
            {
                source = source.Where(x => x.IsCancelled == query.IsCancelled.Value);
            }

            List<Response> items = await source
                .OrderBy(x => x.StartsAtUtc)
                .Select(x => new Response
                {
                    Id = x.Id,
                    Name = x.Name,
                    StartsAtUtc = x.StartsAtUtc,
                    EndsAtUtc = x.EndsAtUtc,
                    Capacity = x.Capacity,
                    IsCancelled = x.IsCancelled
                })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("activities/{id:guid}/instances", async (Guid id, bool? isCancelled, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(id, isCancelled), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesGetInstances));
        }
    }
}

public static class ActivateActivity
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ActivityId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ActivityId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Activity? entity = await context.Activities.SingleOrDefaultAsync(x => x.Id == command.ActivityId, cancellationToken);
            if (entity is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityNotFound(command.ActivityId));
            }

            entity.Metadata = entity.Metadata.SetValue("lifecycle", "active");
            entity.UpdatedAtUtc = DateTimeOffset.UtcNow;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id, State = "active" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/activate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesActivate));
        }
    }
}

public static class DeactivateActivity
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ActivityId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ActivityId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Activity? entity = await context.Activities.SingleOrDefaultAsync(x => x.Id == command.ActivityId, cancellationToken);
            if (entity is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityNotFound(command.ActivityId));
            }

            entity.Metadata = entity.Metadata.SetValue("lifecycle", "inactive");
            entity.UpdatedAtUtc = DateTimeOffset.UtcNow;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id, State = "inactive" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/deactivate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesDeactivate));
        }
    }
}

public static class PublishActivity
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public bool IsPublished { get; set; } }
    public sealed record Command(Guid ActivityId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ActivityId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Activity? entity = await context.Activities.SingleOrDefaultAsync(x => x.Id == command.ActivityId, cancellationToken);
            if (entity is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityNotFound(command.ActivityId));
            }

            entity.IsPublished = true;
            entity.UpdatedAtUtc = DateTimeOffset.UtcNow;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id, IsPublished = entity.IsPublished };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/publish", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesPublish));
        }
    }
}

public static class ArchiveActivity
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ActivityId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ActivityId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Activity? entity = await context.Activities.SingleOrDefaultAsync(x => x.Id == command.ActivityId, cancellationToken);
            if (entity is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityNotFound(command.ActivityId));
            }

            entity.IsPublished = false;
            entity.Metadata = entity.Metadata.SetValue("lifecycle", "archived");
            entity.UpdatedAtUtc = DateTimeOffset.UtcNow;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = entity.Id, State = "archived" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/archive", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesArchive));
        }
    }
}

public static class CancelActivityInstance
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public bool IsCancelled { get; set; } }
    public sealed record Command(Guid ActivityId, Guid InstanceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator() { RuleFor(x => x.ActivityId).NotEmpty(); RuleFor(x => x.InstanceId).NotEmpty(); }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            ActivityInstance? instance = await context.ActivityInstances
                .SingleOrDefaultAsync(x => x.Id == command.InstanceId && x.ActivityId == command.ActivityId, cancellationToken);
            if (instance is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityInstanceNotFound(command.InstanceId));
            }

            instance.IsCancelled = true;
            instance.Metadata = instance.Metadata.SetValue("lifecycle", "cancelled");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = instance.Id, IsCancelled = instance.IsCancelled };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/instances/{instanceId:guid}/cancel", async (Guid id, Guid instanceId, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, instanceId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesCancelInstance));
        }
    }
}

public static class CloseActivityInstance
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ActivityId, Guid InstanceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator() { RuleFor(x => x.ActivityId).NotEmpty(); RuleFor(x => x.InstanceId).NotEmpty(); }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            ActivityInstance? instance = await context.ActivityInstances
                .SingleOrDefaultAsync(x => x.Id == command.InstanceId && x.ActivityId == command.ActivityId, cancellationToken);
            if (instance is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityInstanceNotFound(command.InstanceId));
            }

            instance.Metadata = instance.Metadata.SetValue("lifecycle", "closed");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = instance.Id, State = "closed" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/instances/{instanceId:guid}/close", async (Guid id, Guid instanceId, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, instanceId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesCloseInstance));
        }
    }
}

public static class CompleteActivityInstance
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ActivityId, Guid InstanceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator() { RuleFor(x => x.ActivityId).NotEmpty(); RuleFor(x => x.InstanceId).NotEmpty(); }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            ActivityInstance? instance = await context.ActivityInstances
                .SingleOrDefaultAsync(x => x.Id == command.InstanceId && x.ActivityId == command.ActivityId, cancellationToken);
            if (instance is null)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityInstanceNotFound(command.InstanceId));
            }

            instance.Metadata = instance.Metadata.SetValue("lifecycle", "completed");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = instance.Id, State = "completed" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("activities/{id:guid}/instances/{instanceId:guid}/complete", async (Guid id, Guid instanceId, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, instanceId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.ActivityCatalogue).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ActivitiesCompleteInstance));
        }
    }
}
