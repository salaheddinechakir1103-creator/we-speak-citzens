using System.Text.Json;

namespace HouseOfOrality.Features.Resources;

/// <summary>
/// Associates resources with tags.
/// </summary>
public sealed record class ResourceTagAssignment
{
    public Guid ResourceId { get; set; }
    public Guid ResourceTagId { get; set; }
    public DateTimeOffset AssignedAtUtc { get; set; }
    public string? AssignedByUserId { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required Resource Resource { get; set; }
    public required ResourceTag Tag { get; set; }
}
