using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.ActivityCatalogue;

namespace HouseOfOrality.Features.Partnerships;

/// <summary>
/// Defines contractual quota windows by activity type.
/// </summary>
public sealed class ContractQuota : Entity
{
    public Guid Id { get; set; }
    public Guid ContractId { get; set; }
    public Guid ActivityTypeId { get; set; }
    public int MaxBookings { get; set; }
    public int MaxSeats { get; set; }
    public DateTimeOffset WindowStartUtc { get; set; }
    public DateTimeOffset WindowEndUtc { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required Contract Contract { get; set; }
    public required ActivityType ActivityType { get; set; }
}
