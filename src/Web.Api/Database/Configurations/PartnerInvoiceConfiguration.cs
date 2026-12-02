using HouseOfOrality.Features.Partnerships;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class PartnerInvoiceConfiguration : IEntityTypeConfiguration<PartnerInvoice>
{
    public void Configure(EntityTypeBuilder<PartnerInvoice> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Number).HasMaxLength(32);
        builder.Property(x => x.Period).HasMaxLength(64);
        builder.Property(x => x.AmountExclTax).HasPrecision(18, 2);
        builder.Property(x => x.VatRate).HasPrecision(5, 2);
        builder.Property(x => x.AmountInclTax).HasPrecision(18, 2);

        builder.HasIndex(x => x.Number).IsUnique();

        builder.HasOne(x => x.Partner)
            .WithMany(x => x.Invoices)
            .HasForeignKey(x => x.PartnerId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
