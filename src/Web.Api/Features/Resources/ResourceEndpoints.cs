using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.Resources;

#pragma warning disable IDE0011

public static class UploadResource
{
    public sealed class Request
    {
        public Guid ResourceCategoryId { get; set; }
        public required string Name { get; set; }
        public required string FilePath { get; set; }
        public int Kind { get; set; }
        public string? MimeType { get; set; }
        public long? SizeInBytes { get; set; }
        public string? UploadedByUserId { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid ResourceCategoryId, string Name, string FilePath, ResourceKind Kind, string? MimeType, long? SizeInBytes, string? UploadedByUserId, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ResourceCategoryId).NotEmpty();
            RuleFor(x => x.Name).NotEmpty().MaximumLength(256);
            RuleFor(x => x.FilePath).NotEmpty().MaximumLength(2048);
            RuleFor(x => x.Kind).IsInEnum();
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool categoryExists = await context.ResourceCategories.AnyAsync(x => x.Id == command.ResourceCategoryId, cancellationToken);
            if (!categoryExists)
            {
                return Result.Failure<Response>(Error.NotFound("ResourceCategories.NotFound", $"Resource category with id '{command.ResourceCategoryId}' was not found."));
            }

            var resource = new Resource
            {
                Id = Guid.NewGuid(),
                ResourceCategoryId = command.ResourceCategoryId,
                Category = null!,
                Name = command.Name,
                FilePath = command.FilePath,
                Kind = command.Kind,
                MimeType = command.MimeType,
                SizeInBytes = command.SizeInBytes,
                UploadedByUserId = command.UploadedByUserId,
                CreatedAtUtc = DateTimeOffset.UtcNow,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.Resources.Add(resource);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("resources", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.ResourceCategoryId, request.Name, request.FilePath, (ResourceKind)request.Kind, request.MimeType, request.SizeInBytes, request.UploadedByUserId, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesUpload));
        }
    }
}

public static class GetResources
{
    public sealed class Request
    {
        public Guid? CategoryId { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid ResourceCategoryId { get; set; }
        public string Name { get; set; }
        public string FilePath { get; set; }
        public ResourceKind Kind { get; set; }
        public string? MimeType { get; set; }
    }

    public sealed record Query(Guid? CategoryId) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query> { public Validator() { } }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<Resource> source = context.Resources.AsNoTracking();
            if (query.CategoryId.HasValue)
            {
                source = source.Where(x => x.ResourceCategoryId == query.CategoryId.Value);
            }

            List<Response> items = await source
                .OrderByDescending(x => x.CreatedAtUtc)
                .Select(x => new Response
                {
                    Id = x.Id,
                    ResourceCategoryId = x.ResourceCategoryId,
                    Name = x.Name,
                    FilePath = x.FilePath,
                    Kind = x.Kind,
                    MimeType = x.MimeType
                })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("resources", async (Guid? categoryId, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(categoryId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesGet));
        }
    }
}

public static class GetResource
{
    public sealed class Request { }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid ResourceCategoryId { get; set; }
        public string Name { get; set; }
        public string FilePath { get; set; }
        public ResourceKind Kind { get; set; }
        public string? MimeType { get; set; }
        public long? SizeInBytes { get; set; }
    }

    public sealed record Query(Guid ResourceId) : IQuery<Response>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.ResourceId).NotEmpty();
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Response? resource = await context.Resources
                .AsNoTracking()
                .Where(x => x.Id == query.ResourceId)
                .Select(x => new Response
                {
                    Id = x.Id,
                    ResourceCategoryId = x.ResourceCategoryId,
                    Name = x.Name,
                    FilePath = x.FilePath,
                    Kind = x.Kind,
                    MimeType = x.MimeType,
                    SizeInBytes = x.SizeInBytes
                })
                .SingleOrDefaultAsync(cancellationToken);

            if (resource is null)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(query.ResourceId));
            }

            return resource;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("resources/{id:guid}", async (Guid id, IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesGetById));
        }
    }
}

public static class AssignResourceTag
{
    public sealed class Request
    {
        public Guid ResourceTagId { get; set; }
        public string? AssignedByUserId { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response
    {
        public Guid ResourceId { get; set; }
        public Guid ResourceTagId { get; set; }
    }

    public sealed record Command(Guid ResourceId, Guid ResourceTagId, string? AssignedByUserId, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ResourceId).NotEmpty();
            RuleFor(x => x.ResourceTagId).NotEmpty();
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool resourceExists = await context.Resources.AnyAsync(x => x.Id == command.ResourceId, cancellationToken);
            if (!resourceExists)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(command.ResourceId));
            }

            bool tagExists = await context.ResourceTags.AnyAsync(x => x.Id == command.ResourceTagId, cancellationToken);
            if (!tagExists)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceTagNotFound(command.ResourceTagId));
            }

            bool alreadyAssigned = await context.ResourceTagAssignments
                .AnyAsync(x => x.ResourceId == command.ResourceId && x.ResourceTagId == command.ResourceTagId, cancellationToken);

            if (!alreadyAssigned)
            {
                var assignment = new ResourceTagAssignment
                {
                    ResourceId = command.ResourceId,
                    Resource = null!,
                    ResourceTagId = command.ResourceTagId,
                    Tag = null!,
                    AssignedAtUtc = DateTimeOffset.UtcNow,
                    AssignedByUserId = command.AssignedByUserId,
                    Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
                };

                context.ResourceTagAssignments.Add(assignment);
                await context.SaveChangesAsync(cancellationToken);
            }

            return new Response { ResourceId = command.ResourceId, ResourceTagId = command.ResourceTagId };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("resources/{id:guid}/tags", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(id, request.ResourceTagId, request.AssignedByUserId, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesAssignTag));
        }
    }
}

public static class LinkResourceToActivity
{
    public sealed class Request
    {
        public Guid ResourceId { get; set; }
        public int SortOrder { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response
    {
        public Guid ActivityId { get; set; }
        public Guid ResourceId { get; set; }
    }

    public sealed record Command(Guid ActivityId, Guid ResourceId, int SortOrder, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ActivityId).NotEmpty();
            RuleFor(x => x.ResourceId).NotEmpty();
            RuleFor(x => x.SortOrder).GreaterThanOrEqualTo(0);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool activityExists = await context.Activities.AnyAsync(x => x.Id == command.ActivityId, cancellationToken);
            if (!activityExists)
            {
                return Result.Failure<Response>(ResourceErrors.ActivityNotFound(command.ActivityId));
            }

            bool resourceExists = await context.Resources.AnyAsync(x => x.Id == command.ResourceId, cancellationToken);
            if (!resourceExists)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(command.ResourceId));
            }

            bool linked = await context.ActivityResources
                .AnyAsync(x => x.ActivityId == command.ActivityId && x.ResourceId == command.ResourceId, cancellationToken);

            if (!linked)
            {
                var link = new ActivityResource
                {
                    ActivityId = command.ActivityId,
                    Activity = null!,
                    ResourceId = command.ResourceId,
                    Resource = null!,
                    SortOrder = command.SortOrder,
                    Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
                };

                context.ActivityResources.Add(link);
                await context.SaveChangesAsync(cancellationToken);
            }

#pragma warning restore IDE0011

            return new Response { ActivityId = command.ActivityId, ResourceId = command.ResourceId };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("activities/{id:guid}/resources", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, request.ResourceId, request.SortOrder, request.Metadata), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesLinkToActivity));
        }
    }
}

public static class PublishResource
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ResourceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ResourceId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Resource? resource = await context.Resources.SingleOrDefaultAsync(x => x.Id == command.ResourceId, cancellationToken);
            if (resource is null)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(command.ResourceId));
            }

            resource.Metadata = resource.Metadata.SetValue("lifecycle", "published");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id, State = "published" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("resources/{id:guid}/publish", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesPublish));
        }
    }
}

public static class ArchiveResource
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ResourceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ResourceId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Resource? resource = await context.Resources.SingleOrDefaultAsync(x => x.Id == command.ResourceId, cancellationToken);
            if (resource is null)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(command.ResourceId));
            }

            resource.Metadata = resource.Metadata.SetValue("lifecycle", "archived");
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id, State = "archived" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("resources/{id:guid}/archive", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesArchive));
        }
    }
}

public static class ActivateResource
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ResourceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ResourceId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Resource? resource = await context.Resources.SingleOrDefaultAsync(x => x.Id == command.ResourceId, cancellationToken);
            if (resource is null)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(command.ResourceId));
            }

            resource.Metadata = resource.Metadata.SetValue("active", true);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id, State = "active" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("resources/{id:guid}/activate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesActivate));
        }
    }
}

public static class DeactivateResource
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public string State { get; set; } }
    public sealed record Command(Guid ResourceId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ResourceId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Resource? resource = await context.Resources.SingleOrDefaultAsync(x => x.Id == command.ResourceId, cancellationToken);
            if (resource is null)
            {
                return Result.Failure<Response>(ResourceErrors.ResourceNotFound(command.ResourceId));
            }

            resource.Metadata = resource.Metadata.SetValue("active", false);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = resource.Id, State = "inactive" };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("resources/{id:guid}/deactivate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Resources).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ResourcesDeactivate));
        }
    }
}
