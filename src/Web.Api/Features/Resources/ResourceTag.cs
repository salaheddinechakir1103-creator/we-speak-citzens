using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Resources;

/// <summary>
/// A taxonomy tag that can be assigned to resources.
/// </summary>
public sealed class ResourceTag : Entity
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public ICollection<ResourceTagAssignment> ResourceAssignments { get; set; } = [];
}
