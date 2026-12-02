using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Shop;

/// <summary>A shelf of the Boutique MO (books, objects, textiles…).</summary>
public sealed class ProductCategory : Entity
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public int SortOrder { get; set; }

    public ICollection<Product> Products { get; set; } = [];
}

/// <summary>A piece sold by the Boutique MO. Every piece names who made it.</summary>
public sealed class Product : Entity
{
    public Guid Id { get; set; }
    public Guid CategoryId { get; set; }
    public required string Title { get; set; }
    public string? Description { get; set; }
    public required string Maker { get; set; }
    public string? Materials { get; set; }
    public string? Dimensions { get; set; }
    public string? Variants { get; set; }
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string? DeliveryTerms { get; set; }
    public bool PickupOnly { get; set; }
    public string? ImageKey { get; set; }
    public bool IsPublished { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }

    public ProductCategory Category { get; set; } = null!;
}

/// <summary>An order placed on the website. Prices are copied into the lines,
/// so an order still reads as it was placed even if the catalogue changes.</summary>
public sealed class ShopOrder : Entity
{
    public Guid Id { get; set; }
    public required string Reference { get; set; }
    public DateTimeOffset PlacedAtUtc { get; set; }
    public required string CustomerName { get; set; }
    public required string Email { get; set; }
    public string? Phone { get; set; }
    public Fulfilment Fulfilment { get; set; }
    public string? ShippingAddress { get; set; }
    public string? CustomerNote { get; set; }
    public decimal Subtotal { get; set; }
    public decimal ShippingCost { get; set; }
    public decimal Total { get; set; }
    public OrderPaymentMethod PaymentMethod { get; set; }
    public OrderPaymentStatus PaymentStatus { get; set; }
    public OrderStatus Status { get; set; }

    public ICollection<ShopOrderLine> Lines { get; set; } = [];
}

public sealed class ShopOrderLine
{
    public Guid Id { get; set; }
    public Guid OrderId { get; set; }
    public Guid ProductId { get; set; }
    public required string Title { get; set; }
    public decimal UnitPrice { get; set; }
    public int Quantity { get; set; }

    public ShopOrder Order { get; set; } = null!;
}

public enum Fulfilment
{
    Pickup = 0,
    Shipping = 1
}

public enum OrderPaymentMethod
{
    AtPickup = 0,
    Card = 1
}

public enum OrderPaymentStatus
{
    Pending = 0,
    Paid = 1
}

public enum OrderStatus
{
    ToPrepare = 0,
    Ready = 1,
    HandedOver = 2,
    Shipped = 3,
    Cancelled = 4
}

public static class ShopErrors
{
    public static readonly Error ProductNotFound = Error.NotFound(
        "Shop.ProductNotFound", "The product is not in the catalogue.");

    public static readonly Error CategoryNotFound = Error.NotFound(
        "Shop.CategoryNotFound", "The category does not exist.");

    public static readonly Error SoldOut = Error.Conflict(
        "Shop.SoldOut", "A product of the order is sold out.");

    public static readonly Error InsufficientStock = Error.Conflict(
        "Shop.InsufficientStock", "Not enough stock for a product of the order.");

    public static readonly Error ShippingNotAvailable = Error.Problem(
        "Shop.ShippingNotAvailable", "A product of the order can only be collected at the Maison.");

    public static readonly Error OrderNotFound = Error.NotFound(
        "Shop.OrderNotFound", "No order matches this reference and e-mail.");

    public static readonly Error InvalidStatusChange = Error.Problem(
        "Shop.InvalidStatusChange", "This order cannot move to that status.");
}

/// <summary>The words the API uses for the closed values of the shop.</summary>
public static class ShopVocabulary
{
    /// <summary>Shipping is free above this subtotal (MAD).</summary>
    public const decimal FreeShippingFrom = 800m;

    /// <summary>Flat shipping cost below the threshold (MAD).</summary>
    public const decimal ShippingCost = 60m;

    public static string Of(Fulfilment value) => value == Fulfilment.Shipping ? "shipping" : "pickup";

    public static string Of(OrderPaymentMethod value) => value == OrderPaymentMethod.Card ? "card" : "atPickup";

    public static string Of(OrderPaymentStatus value) => value == OrderPaymentStatus.Paid ? "paid" : "pending";

    public static string Of(OrderStatus value) => value switch
    {
        OrderStatus.Ready => "ready",
        OrderStatus.HandedOver => "handedOver",
        OrderStatus.Shipped => "shipped",
        OrderStatus.Cancelled => "cancelled",
        _ => "toPrepare"
    };

    public static Fulfilment? ParseFulfilment(string? value) => value switch
    {
        "pickup" => Fulfilment.Pickup,
        "shipping" => Fulfilment.Shipping,
        _ => null
    };

    public static OrderStatus? ParseStatus(string? value) => value switch
    {
        "toPrepare" => OrderStatus.ToPrepare,
        "ready" => OrderStatus.Ready,
        "handedOver" => OrderStatus.HandedOver,
        "shipped" => OrderStatus.Shipped,
        "cancelled" => OrderStatus.Cancelled,
        _ => null
    };
}
