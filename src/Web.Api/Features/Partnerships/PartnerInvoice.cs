using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Partnerships;

/// <summary>
/// An invoice issued by the Maison to a partner for its deferred-payment bookings.
/// </summary>
public sealed class PartnerInvoice : Entity
{
    public Guid Id { get; set; }
    public Guid PartnerId { get; set; }
    public required string Number { get; set; }
    public required string Period { get; set; }
    public decimal AmountExclTax { get; set; }
    public decimal VatRate { get; set; }
    public decimal AmountInclTax { get; set; }
    public DateOnly IssuedOn { get; set; }
    public DateOnly DueOn { get; set; }
    public InvoiceStatus Status { get; set; }

    public required Partner Partner { get; set; }
}

public enum InvoiceStatus
{
    Issued = 0,
    Paid = 1,
    Overdue = 2
}
