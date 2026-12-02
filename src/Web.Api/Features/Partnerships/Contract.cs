using System.Text.Json;
using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Partnerships;

/// <summary>
/// Defines the business agreement between Maison de l'Oralité and a partner.
/// </summary>
public sealed class Contract : Entity
{
    public Guid Id { get; set; }
    public Guid PartnerId { get; set; }
    public required string ContractNumber { get; set; }
    public DateTimeOffset EffectiveFromUtc { get; set; }
    public DateTimeOffset? EffectiveToUtc { get; set; }
    public ContractStatus Status { get; set; }
    public decimal DiscountPercent { get; set; }
    public int AnnualSeatQuota { get; set; }
    public decimal? CreditLimit { get; set; }
    public PaymentTerms PaymentTerms { get; set; } = PaymentTerms.Invoice30Days;
    public string? Conditions { get; set; }
    public required JsonDocument Metadata { get; set; } = JsonDocument.Parse("{}");

    public required Partner Partner { get; set; }
    public ICollection<ContractQuota> Quotas { get; set; } = [];
}
