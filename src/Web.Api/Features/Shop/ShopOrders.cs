using System.Security.Cryptography;
using FluentValidation;
using HouseOfOrality.Authorization;
using HouseOfOrality.Common;
using HouseOfOrality.Common.Endpoints;
using HouseOfOrality.Common.Extensions;
using HouseOfOrality.Common.Messaging;
using HouseOfOrality.Database;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace HouseOfOrality.Features.Shop;

/// <summary>The order as the website and the back-office read it.</summary>
public sealed record OrderResponse(
    Guid Id,
    string Reference,
    DateTimeOffset PlacedAtUtc,
    string CustomerName,
    string Email,
    string? Phone,
    string Fulfilment,
    string? ShippingAddress,
    string? CustomerNote,
    int ItemCount,
    decimal Subtotal,
    decimal ShippingCost,
    decimal Total,
    string PaymentMethod,
    string PaymentStatus,
    string Status,
    IReadOnlyList<OrderLineResponse> Lines)
{
    public static OrderResponse From(ShopOrder o) => new(
        o.Id, o.Reference, o.PlacedAtUtc, o.CustomerName, o.Email, o.Phone,
        ShopVocabulary.Of(o.Fulfilment), o.ShippingAddress, o.CustomerNote,
        o.Lines.Sum(l => l.Quantity), o.Subtotal, o.ShippingCost, o.Total,
        ShopVocabulary.Of(o.PaymentMethod), ShopVocabulary.Of(o.PaymentStatus), ShopVocabulary.Of(o.Status),
        o.Lines.Select(l => new OrderLineResponse(l.ProductId, l.Title, l.UnitPrice, l.Quantity)).ToList());
}

public sealed record OrderLineResponse(Guid ProductId, string Title, decimal UnitPrice, int Quantity);

/* ============================================================================
   Placing an order. The basket only sends product ids and quantities: every
   amount is computed here, from the catalogue. Stock is taken line by line
   with a conditional update, inside one transaction, so two customers can
   never buy the same last piece.
   ========================================================================== */
public static class PlaceOrder
{
    public sealed record LineRequest(Guid ProductId, int Quantity);

    public sealed record Request(
        string CustomerName,
        string Email,
        string? Phone,
        string Fulfilment,
        string? ShippingAddress,
        string? Note,
        IReadOnlyList<LineRequest> Lines);

    public sealed record Command(Request Order) : ICommand<OrderResponse>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Order.CustomerName).NotEmpty().MaximumLength(200);
            RuleFor(x => x.Order.Email).NotEmpty().EmailAddress().MaximumLength(320);
            RuleFor(x => x.Order.Phone).MaximumLength(40);
            RuleFor(x => x.Order.Note).MaximumLength(2000);
            RuleFor(x => x.Order.Fulfilment).Must(f => ShopVocabulary.ParseFulfilment(f) is not null)
                .WithMessage("Fulfilment must be pickup or shipping.");
            RuleFor(x => x.Order.ShippingAddress).NotEmpty().MaximumLength(1000)
                .When(x => x.Order.Fulfilment == "shipping");
            RuleFor(x => x.Order.Lines).NotEmpty().Must(l => l.Count <= 30)
                .WithMessage("An order holds between 1 and 30 lines.");
            RuleForEach(x => x.Order.Lines).ChildRules(line =>
            {
                line.RuleFor(l => l.ProductId).NotEmpty();
                line.RuleFor(l => l.Quantity).InclusiveBetween(1, 50);
            });
        }
    }

    internal sealed class Handler(ApplicationDbContext context, IDateTimeProvider dateTimeProvider) : ICommandHandler<Command, OrderResponse>
    {
        public async Task<Result<OrderResponse>> Handle(Command command, CancellationToken cancellationToken)
        {
            Request r = command.Order;
            Fulfilment fulfilment = ShopVocabulary.ParseFulfilment(r.Fulfilment)!.Value;

            // The same product twice in the basket counts as one line.
            var wanted = r.Lines
                .GroupBy(l => l.ProductId)
                .Select(g => new { ProductId = g.Key, Quantity = g.Sum(l => l.Quantity) })
                .ToList();
            var ids = wanted.Select(w => w.ProductId).ToList();

            Dictionary<Guid, Product> products = await context.Products
                .AsNoTracking()
                .Where(p => ids.Contains(p.Id) && p.IsPublished)
                .ToDictionaryAsync(p => p.Id, cancellationToken);

            if (products.Count != ids.Count)
            {
                return Result.Failure<OrderResponse>(ShopErrors.ProductNotFound);
            }

            if (fulfilment == Fulfilment.Shipping && products.Values.Any(p => p.PickupOnly))
            {
                return Result.Failure<OrderResponse>(ShopErrors.ShippingNotAvailable);
            }

            DateTimeOffset now = dateTimeProvider.UtcNow;
            var order = new ShopOrder
            {
                Id = Guid.NewGuid(),
                Reference = $"BQ-{now:yyMMdd}-{RandomNumberGenerator.GetHexString(4)}",
                PlacedAtUtc = now,
                CustomerName = r.CustomerName.Trim(),
                Email = r.Email.Trim(),
                Phone = r.Phone,
                Fulfilment = fulfilment,
                ShippingAddress = fulfilment == Fulfilment.Shipping ? r.ShippingAddress : null,
                CustomerNote = r.Note,
                Status = OrderStatus.ToPrepare,
                // A shipped order is paid by card online (simulated); a pickup is paid at the Maison.
                PaymentMethod = fulfilment == Fulfilment.Shipping ? OrderPaymentMethod.Card : OrderPaymentMethod.AtPickup,
                PaymentStatus = fulfilment == Fulfilment.Shipping ? OrderPaymentStatus.Paid : OrderPaymentStatus.Pending
            };

            foreach (var line in wanted)
            {
                Product p = products[line.ProductId];
                order.Lines.Add(new ShopOrderLine
                {
                    Id = Guid.NewGuid(),
                    OrderId = order.Id,
                    ProductId = p.Id,
                    Title = p.Title,
                    UnitPrice = p.Price,
                    Quantity = line.Quantity
                });
            }

            order.Subtotal = order.Lines.Sum(l => l.UnitPrice * l.Quantity);
            order.ShippingCost = fulfilment == Fulfilment.Shipping && order.Subtotal < ShopVocabulary.FreeShippingFrom
                ? ShopVocabulary.ShippingCost
                : 0m;
            order.Total = order.Subtotal + order.ShippingCost;

            await using IDbContextTransaction transaction = await context.Database.BeginTransactionAsync(cancellationToken);

            foreach (var line in wanted)
            {
                int taken = await context.Products
                    .Where(p => p.Id == line.ProductId && p.Stock >= line.Quantity)
                    .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock - line.Quantity), cancellationToken);

                if (taken == 0)
                {
                    await transaction.RollbackAsync(cancellationToken);
                    return Result.Failure<OrderResponse>(products[line.ProductId].Stock <= 0
                        ? ShopErrors.SoldOut
                        : ShopErrors.InsufficientStock);
                }
            }

            context.ShopOrders.Add(order);
            await context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            return OrderResponse.From(order);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPost("orders", async (Request request, ICommandHandler<Command, OrderResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<OrderResponse> result = await handler.Handle(new Command(request), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            })
            .WithTags(Tags.Shop)
            .AllowAnonymous()
            .RequireRateLimiting(RateLimitingPolicies.Authentication);
        }
    }
}

/* ============================================================================
   A customer follows an order with its reference and the e-mail it was
   placed with: both must match, so references cannot be guessed one by one.
   ========================================================================== */
public static class GetOrderByReference
{
    public sealed record Query(string Reference, string Email) : IQuery<OrderResponse>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator()
        {
            RuleFor(x => x.Reference).NotEmpty().MaximumLength(32);
            RuleFor(x => x.Email).NotEmpty().EmailAddress();
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, OrderResponse>
    {
        public async Task<Result<OrderResponse>> Handle(Query query, CancellationToken cancellationToken)
        {
            // Case-insensitive e-mail match; LIKE wildcards in the address are escaped.
            string email = query.Email.Trim().Replace("\\", "\\\\", StringComparison.Ordinal)
                .Replace("%", "\\%", StringComparison.Ordinal)
                .Replace("_", "\\_", StringComparison.Ordinal);
            string reference = query.Reference.Trim();
            ShopOrder? order = await context.ShopOrders
                .AsNoTracking()
                .Include(o => o.Lines)
                .SingleOrDefaultAsync(o => o.Reference == reference && EF.Functions.ILike(o.Email, email), cancellationToken);

            return order is null ? Result.Failure<OrderResponse>(ShopErrors.OrderNotFound) : OrderResponse.From(order);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("orders/by-reference/{reference}", async (string reference, string? email, IQueryHandler<Query, OrderResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<OrderResponse> result = await handler.Handle(new Query(reference, email ?? string.Empty), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            })
            .WithTags(Tags.Shop)
            .AllowAnonymous()
            .RequireRateLimiting(RateLimitingPolicies.Authentication);
        }
    }
}

/* ============================================================================
   Back-office: the orders to prepare, and moving an order along.
   ========================================================================== */
public static class GetOrders
{
    public sealed record Query(string? Status, int Take) : IQuery<IReadOnlyList<OrderResponse>>;

    public sealed class Validator : AbstractValidator<Query>
    {
        public Validator()
        {
            RuleFor(x => x.Take).InclusiveBetween(1, 500);
            RuleFor(x => x.Status).Must(s => s is null || ShopVocabulary.ParseStatus(s) is not null)
                .WithMessage("Unknown order status.");
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : IQueryHandler<Query, IReadOnlyList<OrderResponse>>
    {
        public async Task<Result<IReadOnlyList<OrderResponse>>> Handle(Query query, CancellationToken cancellationToken)
        {
            IQueryable<ShopOrder> orders = context.ShopOrders.AsNoTracking().Include(o => o.Lines);
            if (ShopVocabulary.ParseStatus(query.Status) is OrderStatus status)
            {
                orders = orders.Where(o => o.Status == status);
            }

            List<ShopOrder> rows = await orders
                .OrderByDescending(o => o.PlacedAtUtc)
                .Take(query.Take)
                .AsSplitQuery()
                .ToListAsync(cancellationToken);

            return rows.Select(OrderResponse.From).ToList();
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapGet("orders", async (string? status, int? take, IQueryHandler<Query, IReadOnlyList<OrderResponse>> handler, CancellationToken cancellationToken) =>
            {
                Result<IReadOnlyList<OrderResponse>> result = await handler.Handle(new Query(status, take ?? 200), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Shop).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ShopGetOrders));
        }
    }
}

public static class ChangeOrderStatus
{
    public sealed record Request(string Status);

    public sealed record Command(Guid Id, string Status) : ICommand<OrderResponse>;

    public sealed class Validator : AbstractValidator<Command>
    {
        public Validator()
        {
            RuleFor(x => x.Id).NotEmpty();
            RuleFor(x => x.Status).Must(s => ShopVocabulary.ParseStatus(s) is not null)
                .WithMessage("Unknown order status.");
        }
    }

    internal sealed class Handler(ApplicationDbContext context) : ICommandHandler<Command, OrderResponse>
    {
        public async Task<Result<OrderResponse>> Handle(Command command, CancellationToken cancellationToken)
        {
            ShopOrder? order = await context.ShopOrders
                .Include(o => o.Lines)
                .SingleOrDefaultAsync(o => o.Id == command.Id, cancellationToken);
            if (order is null)
            {
                return Result.Failure<OrderResponse>(ShopErrors.OrderNotFound);
            }

            OrderStatus next = ShopVocabulary.ParseStatus(command.Status)!.Value;
            bool finished = order.Status is OrderStatus.HandedOver or OrderStatus.Shipped or OrderStatus.Cancelled;
            bool wrongChannel = next == OrderStatus.Shipped && order.Fulfilment != Fulfilment.Shipping
                || next == OrderStatus.HandedOver && order.Fulfilment != Fulfilment.Pickup;
            if (finished || wrongChannel)
            {
                return Result.Failure<OrderResponse>(ShopErrors.InvalidStatusChange);
            }

            if (next == OrderStatus.Cancelled)
            {
                // A cancelled order gives its pieces back to the shelf.
                foreach (ShopOrderLine line in order.Lines)
                {
                    await context.Products
                        .Where(p => p.Id == line.ProductId)
                        .ExecuteUpdateAsync(s => s.SetProperty(p => p.Stock, p => p.Stock + line.Quantity), cancellationToken);
                }
            }

            if (next == OrderStatus.HandedOver)
            {
                // Collected at the Maison: paid at the counter.
                order.PaymentStatus = OrderPaymentStatus.Paid;
            }

            order.Status = next;
            await context.SaveChangesAsync(cancellationToken);
            return OrderResponse.From(order);
        }
    }

    public sealed class Endpoint : IEndpoint
    {
        public void MapEndpoint(IEndpointRouteBuilder app)
        {
            app.MapPut("orders/{id:guid}/status", async (Guid id, Request request, ICommandHandler<Command, OrderResponse> handler, CancellationToken cancellationToken) =>
            {
                Result<OrderResponse> result = await handler.Handle(new Command(id, request.Status), cancellationToken);
                return result.Match(Results.Ok, CustomResults.Problem);
            }).WithTags(Tags.Shop).RequireAuthorization(PermissionClaims.ToPolicyName(PermissionClaims.ShopUpdateOrders));
        }
    }
}
