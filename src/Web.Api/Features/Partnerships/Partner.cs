using System.Text.Json;
using HouseOfOrality.Common;
using HouseOfOrality.Features.Bookings;

namespace HouseOfOrality.Features.Partnerships;

/// <summary>
/// Represents a partner organization that can make bookings under contracts.
/// </summary>
public sealed class Partner : Entity
{
    public Guid Id { get; set; }
    public required string Code { get; set; }
    public required string LegalName { get; set; }
    public string? ContactEmail { get; set; }
    public string? TradeName { get; set; }
    public string? Kind { get; set; }
    public string? ContactName { get; set; }
    public string? ContactRole { get; set; }
    public string? Phone { get; set; }
    public string? TaxId { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTimeOffset CreatedAtUtc { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public ICollection<Contract> Contracts { get; set; } = [];
    public ICollection<Booking> Bookings { get; set; } = [];
    public ICollection<PartnerInvoice> Invoices { get; set; } = [];
}
