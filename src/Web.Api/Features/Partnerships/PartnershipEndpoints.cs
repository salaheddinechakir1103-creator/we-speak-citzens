using System.Text.Json;
using FluentValidation;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.Partnerships;

#pragma warning disable IDE0011

public static class CreatePartner
{
    public sealed class Request
    {
        public required string Code { get; set; }
        public required string LegalName { get; set; }
        public string? ContactEmail { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(string Code, string LegalName, string? ContactEmail, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Code).NotEmpty().MaximumLength(64);
            RuleFor(x => x.LegalName).NotEmpty().MaximumLength(256);
            RuleFor(x => x.ContactEmail).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.ContactEmail));
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            var partner = new Partner
            {
                Id = Guid.NewGuid(),
                Code = command.Code,
                LegalName = command.LegalName,
                ContactEmail = command.ContactEmail,
                IsActive = true,
                CreatedAtUtc = DateTimeOffset.UtcNow,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.Partners.Add(partner);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = partner.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("partners", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.Code, request.LegalName, request.ContactEmail, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnersCreate));
        }
    }
}

public static class GetPartners
{
    public sealed class Request { public bool? IsActive { get; set; } }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public string Code { get; set; }
        public string LegalName { get; set; }
        public bool IsActive { get; set; }
    }

    public sealed record Query(bool? IsActive) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query> { public Validator() { } }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<Partner> source = context.Partners.AsNoTracking();
            if (query.IsActive.HasValue)
            {
                source = source.Where(x => x.IsActive == query.IsActive.Value);
            }

            List<Response> items = await source
                .OrderBy(x => x.LegalName)
                .Select(x => new Response { Id = x.Id, Code = x.Code, LegalName = x.LegalName, IsActive = x.IsActive })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("partners", async (bool? isActive, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(isActive), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnersGet));
        }
    }
}

public static class CreateContract
{
    public sealed class Request
    {
        public Guid PartnerId { get; set; }
        public required string ContractNumber { get; set; }
        public DateTimeOffset EffectiveFromUtc { get; set; }
        public DateTimeOffset? EffectiveToUtc { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid PartnerId, string ContractNumber, DateTimeOffset EffectiveFromUtc, DateTimeOffset? EffectiveToUtc, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.PartnerId).NotEmpty();
            RuleFor(x => x.ContractNumber).NotEmpty().MaximumLength(100);
            RuleFor(x => x.EffectiveToUtc).GreaterThanOrEqualTo(x => x.EffectiveFromUtc).When(x => x.EffectiveToUtc.HasValue);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool partnerExists = await context.Partners.AnyAsync(x => x.Id == command.PartnerId, cancellationToken);
            if (!partnerExists)
            {
                return Result.Failure<Response>(PartnershipErrors.PartnerNotFound(command.PartnerId));
            }

            var contract = new Contract
            {
                Id = Guid.NewGuid(),
                PartnerId = command.PartnerId,
                Partner = null!,
                ContractNumber = command.ContractNumber,
                EffectiveFromUtc = command.EffectiveFromUtc,
                EffectiveToUtc = command.EffectiveToUtc,
                Status = ContractStatus.Draft,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.Contracts.Add(contract);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = contract.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("contracts", async (Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(request.PartnerId, request.ContractNumber, request.EffectiveFromUtc, request.EffectiveToUtc, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsCreate));
        }
    }
}

public static class GetContracts
{
    public sealed class Request { public Guid? PartnerId { get; set; } }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid PartnerId { get; set; }
        public string ContractNumber { get; set; }
        public ContractStatus Status { get; set; }
        public DateTimeOffset EffectiveFromUtc { get; set; }
        public DateTimeOffset? EffectiveToUtc { get; set; }
    }

    public sealed record Query(Guid? PartnerId) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query> { public Validator() { } }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<Contract> source = context.Contracts.AsNoTracking();
            if (query.PartnerId.HasValue)
            {
                source = source.Where(x => x.PartnerId == query.PartnerId.Value);
            }

            List<Response> items = await source
                .OrderByDescending(x => x.EffectiveFromUtc)
                .Select(x => new Response
                {
                    Id = x.Id,
                    PartnerId = x.PartnerId,
                    ContractNumber = x.ContractNumber,
                    Status = x.Status,
                    EffectiveFromUtc = x.EffectiveFromUtc,
                    EffectiveToUtc = x.EffectiveToUtc
                })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("contracts", async (Guid? partnerId, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(partnerId), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsGet));
        }
    }
}

public static class CreateContractQuota
{
    public sealed class Request
    {
        public Guid ActivityTypeId { get; set; }
        public int MaxBookings { get; set; }
        public int MaxSeats { get; set; }
        public DateTimeOffset WindowStartUtc { get; set; }
        public DateTimeOffset WindowEndUtc { get; set; }
        public Dictionary<string, object?> Metadata { get; set; } = [];
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid ContractId, Guid ActivityTypeId, int MaxBookings, int MaxSeats, DateTimeOffset WindowStartUtc, DateTimeOffset WindowEndUtc, Dictionary<string, object?> Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ContractId).NotEmpty();
            RuleFor(x => x.ActivityTypeId).NotEmpty();
            RuleFor(x => x.MaxBookings).GreaterThanOrEqualTo(0);
            RuleFor(x => x.MaxSeats).GreaterThanOrEqualTo(0);
            RuleFor(x => x.WindowEndUtc).GreaterThanOrEqualTo(x => x.WindowStartUtc);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            bool contractExists = await context.Contracts.AnyAsync(x => x.Id == command.ContractId, cancellationToken);
            if (!contractExists)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(command.ContractId));
            }

            bool activityTypeExists = await context.ActivityTypes.AnyAsync(x => x.Id == command.ActivityTypeId, cancellationToken);
            if (!activityTypeExists)
            {
                return Result.Failure<Response>(ActivityCatalogueErrors.ActivityTypeNotFound(command.ActivityTypeId));
            }

            var quota = new ContractQuota
            {
                Id = Guid.NewGuid(),
                ContractId = command.ContractId,
                Contract = null!,
                ActivityTypeId = command.ActivityTypeId,
                ActivityType = null!,
                MaxBookings = command.MaxBookings,
                MaxSeats = command.MaxSeats,
                WindowStartUtc = command.WindowStartUtc,
                WindowEndUtc = command.WindowEndUtc,
                Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata))
            };

            context.ContractQuotas.Add(quota);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = quota.Id };
        }

#pragma warning restore IDE0011
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("contracts/{id:guid}/quotas", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(id, request.ActivityTypeId, request.MaxBookings, request.MaxSeats, request.WindowStartUtc, request.WindowEndUtc, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsCreateQuota));
        }
    }
}

public static class ActivatePartner
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public bool IsActive { get; set; } }
    public sealed record Command(Guid PartnerId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.PartnerId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Partner? partner = await context.Partners.SingleOrDefaultAsync(x => x.Id == command.PartnerId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<Response>(PartnershipErrors.PartnerNotFound(command.PartnerId));
            }

            partner.IsActive = true;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = partner.Id, IsActive = partner.IsActive };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("partners/{id:guid}/activate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnersActivate));
        }
    }
}

public static class DeactivatePartner
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public bool IsActive { get; set; } }
    public sealed record Command(Guid PartnerId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.PartnerId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Partner? partner = await context.Partners.SingleOrDefaultAsync(x => x.Id == command.PartnerId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<Response>(PartnershipErrors.PartnerNotFound(command.PartnerId));
            }

            partner.IsActive = false;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = partner.Id, IsActive = partner.IsActive };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("partners/{id:guid}/deactivate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnersDeactivate));
        }
    }
}

public static class ActivateContract
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public ContractStatus Status { get; set; } }
    public sealed record Command(Guid ContractId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ContractId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Contract? contract = await context.Contracts.SingleOrDefaultAsync(x => x.Id == command.ContractId, cancellationToken);
            if (contract is null)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(command.ContractId));
            }

            contract.Status = ContractStatus.Active;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = contract.Id, Status = contract.Status };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("contracts/{id:guid}/activate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsActivate));
        }
    }
}

public static class DeactivateContract
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public ContractStatus Status { get; set; } }
    public sealed record Command(Guid ContractId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ContractId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Contract? contract = await context.Contracts.SingleOrDefaultAsync(x => x.Id == command.ContractId, cancellationToken);
            if (contract is null)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(command.ContractId));
            }

            contract.Status = ContractStatus.Suspended;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = contract.Id, Status = contract.Status };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("contracts/{id:guid}/deactivate", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsDeactivate));
        }
    }
}

public static class CloseContract
{
    public sealed class Request { }
    public sealed class Response { public Guid Id { get; set; } public ContractStatus Status { get; set; } }
    public sealed record Command(Guid ContractId) : ICommand<Response>;
    public sealed class Validator : AbstractValidator<Command> { public Validator() => RuleFor(x => x.ContractId).NotEmpty(); }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Contract? contract = await context.Contracts.SingleOrDefaultAsync(x => x.Id == command.ContractId, cancellationToken);
            if (contract is null)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(command.ContractId));
            }

            contract.Status = ContractStatus.Expired;
            contract.EffectiveToUtc = DateTimeOffset.UtcNow;
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = contract.Id, Status = contract.Status };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("contracts/{id:guid}/close", async (Guid id, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsClose));
        }
    }
}

public static class RenewContract
{
    public sealed class Request
    {
        public DateTimeOffset? EffectiveToUtc { get; set; }
    }

    public sealed class Response
    {
        public Guid Id { get; set; }
        public ContractStatus Status { get; set; }
        public DateTimeOffset? EffectiveToUtc { get; set; }
    }

    public sealed record Command(Guid ContractId, DateTimeOffset? EffectiveToUtc) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ContractId).NotEmpty();
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Contract? contract = await context.Contracts.SingleOrDefaultAsync(x => x.Id == command.ContractId, cancellationToken);
            if (contract is null)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(command.ContractId));
            }

            contract.Status = ContractStatus.Active;
            if (command.EffectiveToUtc.HasValue)
            {
                contract.EffectiveToUtc = command.EffectiveToUtc;
            }

            contract.Metadata = contract.Metadata.SetValue("renewedAtUtc", DateTimeOffset.UtcNow);
            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = contract.Id, Status = contract.Status, EffectiveToUtc = contract.EffectiveToUtc };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("contracts/{id:guid}/renew", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Command(id, request.EffectiveToUtc), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsRenew));
        }
    }
}

public static class GetPartnerById
{
    public sealed class Response
    {
        public Guid Id { get; set; }
        public required string Code { get; set; }
        public required string LegalName { get; set; }
        public string? ContactEmail { get; set; }
        public bool IsActive { get; set; }
        public DateTimeOffset CreatedAtUtc { get; set; }
        public JsonElement Metadata { get; set; }
    }

    public sealed record Query(Guid PartnerId) : IQuery<Response>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.PartnerId).NotEmpty();
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Partner? partner = await context.Partners
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == query.PartnerId, cancellationToken);

            if (partner is null)
            {
                return Result.Failure<Response>(PartnershipErrors.PartnerNotFound(query.PartnerId));
            }

            return new Response
            {
                Id = partner.Id,
                Code = partner.Code,
                LegalName = partner.LegalName,
                ContactEmail = partner.ContactEmail,
                IsActive = partner.IsActive,
                CreatedAtUtc = partner.CreatedAtUtc,
                Metadata = partner.Metadata.RootElement.Clone()
            };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("partners/{id:guid}", async (Guid id, IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnersGetById));
        }
    }
}

public static class UpdatePartner
{
    public sealed class Request
    {
        public required string LegalName { get; set; }
        public string? ContactEmail { get; set; }
        public Dictionary<string, object?>? Metadata { get; set; }
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid PartnerId, string LegalName, string? ContactEmail, Dictionary<string, object?>? Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.PartnerId).NotEmpty();
            RuleFor(x => x.LegalName).NotEmpty().MaximumLength(256);
            RuleFor(x => x.ContactEmail).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.ContactEmail));
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Partner? partner = await context.Partners.SingleOrDefaultAsync(x => x.Id == command.PartnerId, cancellationToken);
            if (partner is null)
            {
                return Result.Failure<Response>(PartnershipErrors.PartnerNotFound(command.PartnerId));
            }

            partner.LegalName = command.LegalName;
            partner.ContactEmail = command.ContactEmail;
            if (command.Metadata is not null)
            {
                partner.Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata));
            }

            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = partner.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("partners/{id:guid}", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(id, request.LegalName, request.ContactEmail, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.PartnersUpdate));
        }
    }
}

public static class GetContractById
{
    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid PartnerId { get; set; }
        public required string ContractNumber { get; set; }
        public ContractStatus Status { get; set; }
        public DateTimeOffset EffectiveFromUtc { get; set; }
        public DateTimeOffset? EffectiveToUtc { get; set; }
        public JsonElement Metadata { get; set; }
    }

    public sealed record Query(Guid ContractId) : IQuery<Response>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.ContractId).NotEmpty();
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Contract? contract = await context.Contracts
                .AsNoTracking()
                .SingleOrDefaultAsync(x => x.Id == query.ContractId, cancellationToken);

            if (contract is null)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(query.ContractId));
            }

            return new Response
            {
                Id = contract.Id,
                PartnerId = contract.PartnerId,
                ContractNumber = contract.ContractNumber,
                Status = contract.Status,
                EffectiveFromUtc = contract.EffectiveFromUtc,
                EffectiveToUtc = contract.EffectiveToUtc,
                Metadata = contract.Metadata.RootElement.Clone()
            };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("contracts/{id:guid}", async (Guid id, IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsGetById));
        }
    }
}

public static class UpdateContract
{
    public sealed class Request
    {
        public required string ContractNumber { get; set; }
        public DateTimeOffset EffectiveFromUtc { get; set; }
        public DateTimeOffset? EffectiveToUtc { get; set; }
        public Dictionary<string, object?>? Metadata { get; set; }
    }

    public sealed class Response { public Guid Id { get; set; } }

    public sealed record Command(Guid ContractId, string ContractNumber, DateTimeOffset EffectiveFromUtc, DateTimeOffset? EffectiveToUtc, Dictionary<string, object?>? Metadata) : ICommand<Response>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.ContractId).NotEmpty();
            RuleFor(x => x.ContractNumber).NotEmpty().MaximumLength(100);
            RuleFor(x => x.EffectiveToUtc).GreaterThanOrEqualTo(x => x.EffectiveFromUtc).When(x => x.EffectiveToUtc.HasValue);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, Response>
    {
        public async Task<Result<Response>> Handle(Command command, CancellationToken cancellationToken)
        {
            Contract? contract = await context.Contracts.SingleOrDefaultAsync(x => x.Id == command.ContractId, cancellationToken);
            if (contract is null)
            {
                return Result.Failure<Response>(PartnershipErrors.ContractNotFound(command.ContractId));
            }

            contract.ContractNumber = command.ContractNumber;
            contract.EffectiveFromUtc = command.EffectiveFromUtc;
            contract.EffectiveToUtc = command.EffectiveToUtc;
            if (command.Metadata is not null)
            {
                contract.Metadata = JsonDocument.Parse(JsonSerializer.Serialize(command.Metadata));
            }

            await context.SaveChangesAsync(cancellationToken);

            return new Response { Id = contract.Id };
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("contracts/{id:guid}", async (Guid id, Request request, ICommandHandler<Command, Response> handler, CancellationToken cancellationToken) =>
            {
                var command = new Command(id, request.ContractNumber, request.EffectiveFromUtc, request.EffectiveToUtc, request.Metadata);
                Result<Response> result = await handler.Handle(command, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsUpdate));
        }
    }
}

public static class GetContractQuotas
{
    public sealed class Response
    {
        public Guid Id { get; set; }
        public Guid ContractId { get; set; }
        public Guid ActivityTypeId { get; set; }
        public required string ActivityTypeName { get; set; }
        public int MaxBookings { get; set; }
        public int MaxSeats { get; set; }
        public DateTimeOffset WindowStartUtc { get; set; }
        public DateTimeOffset WindowEndUtc { get; set; }
    }

    public sealed record Query(Guid ContractId) : IQuery<IReadOnlyList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator() => RuleFor(x => x.ContractId).NotEmpty();
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            bool contractExists = await context.Contracts.AnyAsync(x => x.Id == query.ContractId, cancellationToken);
            if (!contractExists)
            {
                return Result.Failure<IReadOnlyList<Response>>(PartnershipErrors.ContractNotFound(query.ContractId));
            }

            List<Response> items = await context.ContractQuotas
                .AsNoTracking()
                .Where(x => x.ContractId == query.ContractId)
                .OrderBy(x => x.WindowStartUtc)
                .Select(x => new Response
                {
                    Id = x.Id,
                    ContractId = x.ContractId,
                    ActivityTypeId = x.ActivityTypeId,
                    ActivityTypeName = x.ActivityType.Name,
                    MaxBookings = x.MaxBookings,
                    MaxSeats = x.MaxSeats,
                    WindowStartUtc = x.WindowStartUtc,
                    WindowEndUtc = x.WindowEndUtc
                })
                .ToListAsync(cancellationToken);

            return items;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("contracts/{id:guid}/quotas", async (Guid id, IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Partnerships).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ContractsGetQuotas));
        }
    }
}
