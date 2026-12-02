using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Resources;

/// <summary>
/// Groups resources for browsing and filtering.
/// </summary>
public sealed class ResourceCategory : Entity
{
    public Guid Id { get; set; }
    public required string Name { get; set; }
    public string? Description { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public ICollection<Resource> Resources { get; set; } = [];
}
