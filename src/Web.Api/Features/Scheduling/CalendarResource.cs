using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Scheduling;

/// <summary>
/// Represents a schedulable asset such as room, staff member, or equipment.
/// </summary>
public sealed class CalendarResource : Entity
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public CalendarResourceType Type { get; set; }
    public string? TimeZoneId { get; set; }
    public bool IsActive { get; set; } = true;
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public ICollection<CalendarEvent> Events { get; set; } = [];
}
