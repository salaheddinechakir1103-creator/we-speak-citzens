using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.System;

/// <summary>
/// Stores immutable audit events for security and traceability.
/// </summary>
public sealed class AuditLog : Entity
{
    public Guid Id { get; set; }
    public DateTimeOffset OccurredAtUtc { get; set; }
    public required string Action { get; set; }
    public required string EntityName { get; set; }
    public required string EntityId { get; set; }
    public string? UserId { get; set; }
    public string? CorrelationId { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");
    public required JsonDocument Data { get; set; } = JsonDocument.Parse("{}");
}
