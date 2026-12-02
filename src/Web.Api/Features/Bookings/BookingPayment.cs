using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Bookings;

/// <summary>
/// Stores payment attempts and outcomes for a booking.
/// </summary>
public sealed class BookingPayment : Entity
{
    public Guid Id { get; set; }
    public Guid BookingId { get; set; }
    public DateTimeOffset PaidAtUtc { get; set; }
    public decimal Amount { get; set; }
    public required string Currency { get; set; }
    public PaymentStatus Status { get; set; }
    public PaymentMethod Method { get; set; }
    public required string ProviderReference { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required Booking Booking { get; set; }
}
