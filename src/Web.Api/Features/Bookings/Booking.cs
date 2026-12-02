using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Partnerships;

namespace HouseOfOrality.Features.Bookings;

/// <summary>
/// Captures a reservation request made by an individual identity user or partner.
/// </summary>
public sealed class Booking : Entity
{
    public Guid Id { get; set; }
    public Guid ActivityInstanceId { get; set; }
    public string? UserId { get; set; }
    public Guid? PartnerId { get; set; }
    public int Seats { get; set; } = 1;
    public BookingStatus Status { get; set; }
    public DateTimeOffset BookedAtUtc { get; set; }
    public DateTimeOffset? CancelledAtUtc { get; set; }
    public string? Reference { get; set; }
    public decimal GrossAmount { get; set; }
    public decimal DiscountPercent { get; set; }
    public decimal TotalAmount { get; set; }
    public BillingStatus BillingStatus { get; set; } = BillingStatus.NotApplicable;
    public required string Currency { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required ActivityInstance ActivityInstance { get; set; }
    public Partner? Partner { get; set; }
    public ICollection<BookingPayment> Payments { get; set; } = [];
}
