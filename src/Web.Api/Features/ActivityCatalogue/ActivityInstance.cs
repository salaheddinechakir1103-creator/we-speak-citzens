using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Scheduling;

namespace HouseOfOrality.Features.ActivityCatalogue;

/// <summary>
/// Represents a scheduled occurrence of an activity template.
/// </summary>
public sealed class ActivityInstance : Entity
{
    public Guid Id { get; set; }
    public Guid ActivityId { get; set; }
    public Guid? CalendarEventId { get; set; }
    public required string Name { get; set; }
    public DateTimeOffset StartsAtUtc { get; set; }
    public DateTimeOffset EndsAtUtc { get; set; }
    public int Capacity { get; set; }
    public bool IsCancelled { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required Activity Activity { get; set; }
    public CalendarEvent? CalendarEvent { get; set; }
    public ICollection<Booking> Bookings { get; set; } = [];
}
