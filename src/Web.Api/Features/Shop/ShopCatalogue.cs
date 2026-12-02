using FluentValidation;
using HouseOfOrality.Authorization;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.Shop;

/* ============================================================================
   The Boutique MO catalogue, as the public website reads it: the shelves,
   the published products (search, filter, sort, paging) and one product.
   ========================================================================== */
public static class GetProductCategories
{
    public sealed record Response(Guid Id, string Name, int ProductCount);

    public sealed record Query : IQuery<IReadOnlyList<Response>>;

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            List<Response> categories = await context.ProductCategories
                .AsNoTracking()
                .OrderBy(c => c.SortOrder).ThenBy(c => c.Name)
                .Select(c => new Response(c.Id, c.Name, c.Products.Count(p => p.IsPublished)))
                .ToListAsync(cancellationToken);
            return categories;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("product-categories", async (IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Shop).AllowAnonymous();
        }
    }
}

public static class GetProducts
{
    public sealed record Response(
        Guid Id,
        string Title,
        string Maker,
        decimal Price,
        int Stock,
        string? ImageKey,
        Guid CategoryId,
        string CategoryName,
        string? DeliveryTerms,
        bool PickupOnly);

    public sealed record Query(Guid? CategoryId, string? Search, string Sort, int Page, int PageSize) : IQuery<PagedList<Response>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator()
        {
            RuleFor(x => x.Sort).Must(s => s is "title" or "price" or "priceDesc")
                .WithMessage("Sort must be title, price or priceDesc.");
            RuleFor(x => x.Page).GreaterThanOrEqualTo(1);
            RuleFor(x => x.PageSize).InclusiveBetween(1, 100);
            RuleFor(x => x.Search).MaximumLength(100);
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, PagedList<Response>>
    {
        public async Task<Result<PagedList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<Product> products = context.Products.AsNoTracking().Where(p => p.IsPublished);

            if (query.CategoryId is Guid categoryId)
            {
                products = products.Where(p => p.CategoryId == categoryId);
            }

            if (!string.IsNullOrWhiteSpace(query.Search))
            {
                string pattern = $"%{query.Search.Trim()}%";
                products = products.Where(p =>
                    EF.Functions.ILike(p.Title, pattern)
                    || EF.Functions.ILike(p.Maker, pattern)
                    || p.Materials != null && EF.Functions.ILike(p.Materials, pattern)
                    || p.Description != null && EF.Functions.ILike(p.Description, pattern));
            }

            products = query.Sort switch
            {
                "price" => products.OrderBy(p => p.Price).ThenBy(p => p.Title),
                "priceDesc" => products.OrderByDescending(p => p.Price).ThenBy(p => p.Title),
                _ => products.OrderBy(p => p.Title)
            };

            IQueryable<Response> rows = products.Select(p => new Response(
                p.Id, p.Title, p.Maker, p.Price, p.Stock, p.ImageKey,
                p.CategoryId, p.Category.Name, p.DeliveryTerms, p.PickupOnly));

            return await PagedList<Response>.CreateAsync(rows, query.Page, query.PageSize, cancellationToken);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("products", async (Guid? categoryId, string? search, string? sort, int? page, int? pageSize,
                IQueryHandler<Query, PagedList<Response>> handler, CancellationToken cancellationToken) =>
            {
                var query = new Query(categoryId, search, sort ?? "title", page ?? 1, pageSize ?? 24);
                Result<PagedList<Response>> result = await handler.Handle(query, cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Shop).AllowAnonymous();
        }
    }
}

public static class GetProductById
{
    public sealed record Response(
        Guid Id,
        string Title,
        string Maker,
        decimal Price,
        int Stock,
        string? ImageKey,
        Guid CategoryId,
        string CategoryName,
        string? DeliveryTerms,
        bool PickupOnly,
        string? Description,
        string? Materials,
        string? Dimensions,
        string? Variants);

    public sealed record Query(Guid Id) : IQuery<Response>;

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, Response>
    {
        public async Task<Result<Response>> Handle(Query query, CancellationToken cancellationToken)
        {
            Response? product = await context.Products
                .AsNoTracking()
                .Where(p => p.Id == query.Id && p.IsPublished)
                .Select(p => new Response(
                    p.Id, p.Title, p.Maker, p.Price, p.Stock, p.ImageKey,
                    p.CategoryId, p.Category.Name, p.DeliveryTerms, p.PickupOnly,
                    p.Description, p.Materials, p.Dimensions, p.Variants))
                .SingleOrDefaultAsync(cancellationToken);

            return product is null ? Result.Failure<Response>(ShopErrors.ProductNotFound) : product;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("products/{id:guid}", async (Guid id, IQueryHandler<Query, Response> handler, CancellationToken cancellationToken) =>
            {
                Result<Response> result = await handler.Handle(new Query(id), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Shop).AllowAnonymous();
        }
    }
}

/* ============================================================================
   Back-office: add a product, or change one (price, stock, publication).
   ========================================================================== */
public static class SaveProduct
{
    public sealed record Request(
        Guid CategoryId,
        string Title,
        string Maker,
        decimal Price,
        int Stock,
        string? Description,
        string? Materials,
        string? Dimensions,
        string? Variants,
        string? DeliveryTerms,
        bool PickupOnly,
        string? ImageKey,
        bool IsPublished);

    public sealed record Command(Guid? Id, Request Product) : ICommand<Guid>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Product.CategoryId).NotEmpty();
            RuleFor(x => x.Product.Title).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Product.Maker).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Product.Price).GreaterThan(0);
            RuleFor(x => x.Product.Stock).GreaterThanOrEqualTo(0);
            RuleFor(x => x.Product.Description).MaximumLength(4000);
            RuleFor(x => x.Product.Materials).MaximumLength(400);
            RuleFor(x => x.Product.Dimensions).MaximumLength(120);
            RuleFor(x => x.Product.Variants).MaximumLength(400);
            RuleFor(x => x.Product.DeliveryTerms).MaximumLength(200);
            RuleFor(x => x.Product.ImageKey).MaximumLength(120);
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider) : ICommandHandler<Command, Guid>
    {
        public async Task<Result<Guid>> Handle(Command command, CancellationToken cancellationToken)
        {
            Request r = command.Product;
            if (!await context.ProductCategories.AnyAsync(c => c.Id == r.CategoryId, cancellationToken))
            {
                return Result.Failure<Guid>(ShopErrors.CategoryNotFound);
            }

            Product? product;
            if (command.Id is Guid id)
            {
                product = await context.Products.SingleOrDefaultAsync(p => p.Id == id, cancellationToken);
                if (product is null)
                {
                    return Result.Failure<Guid>(ShopErrors.ProductNotFound);
                }
            }
            else
            {
                product = new Product { Id = Guid.NewGuid(), Title = r.Title, Maker = r.Maker, CreatedAtUtc = dateTimeProvider.UtcNow };
                context.Products.Add(product);
            }

            product.CategoryId = r.CategoryId;
            product.Title = r.Title.Trim();
            product.Maker = r.Maker.Trim();
            product.Price = r.Price;
            product.Stock = r.Stock;
            product.Description = r.Description;
            product.Materials = r.Materials;
            product.Dimensions = r.Dimensions;
            product.Variants = r.Variants;
            product.DeliveryTerms = r.DeliveryTerms;
            product.PickupOnly = r.PickupOnly;
            product.ImageKey = r.ImageKey;
            product.IsPublished = r.IsPublished;

            await context.SaveChangesAsync(cancellationToken);
            return product.Id;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("products", async (Request request, ICommandHandler<Command, Guid> handler, CancellationToken cancellationToken) =>
            {
                Result<Guid> result = await handler.Handle(new Command(null, request), cancellationToken);
                return result.Match(id => Results.Created($"/products/{id}", new { id }), CustomResults.Problem);
            }).WithTags(Tags.Shop).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ShopManageProducts));

            app.MapPut("products/{id:guid}", async (Guid id, Request request, ICommandHandler<Command, Guid> handler, CancellationToken cancellationToken) =>
            {
                Result<Guid> result = await handler.Handle(new Command(id, request), cancellationToken);
                return result.Match(_ => Results.NoContent(), CustomResults.Problem);
            }).WithTags(Tags.Shop).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ShopManageProducts));
        }
    }
}

/* ============================================================================
   Back-office: every product, published or not, with what is needed to edit it.
   ========================================================================== */
public static class GetProductsForManagement
{
    public sealed record Response(
        Guid Id,
        Guid CategoryId,
        string CategoryName,
        string Title,
        string Maker,
        decimal Price,
        int Stock,
        string? Description,
        string? Materials,
        string? Dimensions,
        string? Variants,
        string? DeliveryTerms,
        bool PickupOnly,
        string? ImageKey,
        bool IsPublished);

    public sealed record Query : IQuery<IReadOnlyList<Response>>;

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<Response>>
    {
        public async Task<Result<IReadOnlyList<Response>>> Handle(Query query, CancellationToken cancellationToken)
        {
            List<Response> products = await context.Products
                .AsNoTracking()
                .OrderBy(p => p.Category.SortOrder).ThenBy(p => p.Title)
                .Select(p => new Response(
                    p.Id, p.CategoryId, p.Category.Name, p.Title, p.Maker, p.Price, p.Stock,
                    p.Description, p.Materials, p.Dimensions, p.Variants, p.DeliveryTerms,
                    p.PickupOnly, p.ImageKey, p.IsPublished))
                .ToListAsync(cancellationToken);
            return products;
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("products/manage", async (IQueryHandler<Query, IReadOnlyList<Response>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<Response>> result = await handler.Handle(new Query(), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Shop).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ShopManageProducts));
        }
    }
}
