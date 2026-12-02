using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.ActivityCatalogue;

namespace HouseOfOrality.Features.Resources;

/// <summary>
/// Represents a MinIO-backed resource identified by FilePath.
/// </summary>
public sealed class Resource : Entity
{
    public Guid Id { get; set; }
    public Guid ResourceCategoryId { get; set; }
    public required string Name { get; set; }
    public required string FilePath { get; set; }
    public ResourceKind Kind { get; set; }
    public string? MimeType { get; set; }
    public long? SizeInBytes { get; set; }
    public DateTimeOffset CreatedAtUtc { get; set; }
    public string? UploadedByUserId { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required ResourceCategory Category { get; set; }
    public ICollection<ResourceTagAssignment> TagAssignments { get; set; } = [];
    public ICollection<ActivityResource> ActivityResources { get; set; } = [];
}
