using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.ActivityCatalogue;

namespace HouseOfOrality.Features.Scheduling;

/// <summary>
/// Represents a calendar reservation linked to a resource.
/// </summary>
public sealed class CalendarEvent : Entity
{
    public Guid Id { get; set; }
    public Guid CalendarResourceId { get; set; }
    public required string Subject { get; set; }
    public DateTimeOffset StartsAtUtc { get; set; }
    public DateTimeOffset EndsAtUtc { get; set; }
    public CalendarEventStatus Status { get; set; }
    public string? ExternalReference { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required CalendarResource CalendarResource { get; set; }
    public ActivityInstance? ActivityInstance { get; set; }
}
