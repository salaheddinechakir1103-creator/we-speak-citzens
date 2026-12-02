using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.Resources;

namespace HouseOfOrality.Features.ActivityCatalogue;

/// <summary>
/// Describes a bookable offer template.
/// </summary>
public sealed class Activity : Entity
{
    public Guid Id { get; set; }
    public Guid ActivityTypeId { get; set; }
    public required string Slug { get; set; }
    public required string Title { get; set; }
    public string? Summary { get; set; }
    public TimeSpan DefaultDuration { get; set; }
    public decimal BasePrice { get; set; }
    public required string Currency { get; set; }
    public bool IsPublished { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public DateTimeOffset? UpdatedAtUtc { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required ActivityType ActivityType { get; set; }
    public ICollection<ActivityInstance> Instances { get; set; } = [];
    public ICollection<ActivityResource> ActivityResources { get; set; } = [];
}
