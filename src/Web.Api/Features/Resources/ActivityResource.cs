using System.Text.Json;
using HouseOfOrality.Features.ActivityCatalogue;

namespace HouseOfOrality.Features.Resources;

/// <summary>
/// Associates resources to an activity offer.
/// </summary>
public sealed record class ActivityResource
{
    public Guid ActivityId { get; set; }
    public Guid ResourceId { get; set; }
    public int SortOrder { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required Activity Activity { get; set; }
    public required Resource Resource { get; set; }
}
