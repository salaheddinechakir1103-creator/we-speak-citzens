using HouseOfOrality.Features.Partnerships;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ContractConfiguration : IEntityTypeConfiguration<Contract>
{
    public void Configure(EntityTypeBuilder<Contract> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.ContractNumber).HasMaxLength(100);
        builder.Property(x => x.DiscountPercent).HasPrecision(5, 2);
        builder.Property(x => x.CreditLimit).HasPrecision(18, 2);
        builder.Property(x => x.Conditions).HasMaxLength(4000);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasIndex(x => x.ContractNumber).IsUnique();

        builder.ToTable(tableBuilder =>
            tableBuilder.HasCheckConstraint("CK_Contract_DateRange", "\"effective_to_utc\" IS NULL OR \"effective_from_utc\" <= \"effective_to_utc\""));

        builder.HasMany(x => x.Quotas)
            .WithOne(x => x.Contract)
            .HasForeignKey(x => x.ContractId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
