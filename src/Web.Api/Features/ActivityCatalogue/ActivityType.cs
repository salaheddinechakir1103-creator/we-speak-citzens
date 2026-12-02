using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.ActivityCatalogue;

/// <summary>
/// Defines a functional category for activities that can be booked.
/// </summary>
public sealed class ActivityType : Entity
{
    public Guid Id { get; set; }
    public required string Code { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset? UpdatedAtUtc { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public ICollection<Activity> Activities { get; set; } = [];
}
