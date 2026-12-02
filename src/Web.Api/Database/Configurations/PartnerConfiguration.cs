using HouseOfOrality.Features.Partnerships;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class PartnerConfiguration : IEntityTypeConfiguration<Partner>
{
    public void Configure(EntityTypeBuilder<Partner> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Code).HasMaxLength(64);
        builder.Property(x => x.LegalName).HasMaxLength(256);
        builder.Property(x => x.ContactEmail).HasMaxLength(320);
        builder.Property(x => x.TradeName).HasMaxLength(256);
        builder.Property(x => x.Kind).HasMaxLength(64);
        builder.Property(x => x.ContactName).HasMaxLength(256);
        builder.Property(x => x.ContactRole).HasMaxLength(128);
        builder.Property(x => x.Phone).HasMaxLength(64);
        builder.Property(x => x.TaxId).HasMaxLength(64);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasIndex(x => x.Code).IsUnique();

        builder.HasMany(x => x.Contracts)
            .WithOne(x => x.Partner)
            .HasForeignKey(x => x.PartnerId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
