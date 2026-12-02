using HouseOfOrality.Features.Partnerships;
using HouseOfOrality.Features.ActivityCatalogue;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ContractQuotaConfiguration : IEntityTypeConfiguration<ContractQuota>
{
    public void Configure(EntityTypeBuilder<ContractQuota> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.ToTable(tableBuilder =>
        {
            tableBuilder.HasCheckConstraint("CK_ContractQuota_DateRange", "\"window_start_utc\" <= \"window_end_utc\"");
            tableBuilder.HasCheckConstraint("CK_ContractQuota_MaxBookings", "\"max_bookings\" >= 0");
            tableBuilder.HasCheckConstraint("CK_ContractQuota_MaxSeats", "\"max_seats\" >= 0");
        });

        builder.HasOne(x => x.ActivityType)
            .WithMany()
            .HasForeignKey(x => x.ActivityTypeId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasIndex(x => new { x.ContractId, x.ActivityTypeId, x.WindowStartUtc, x.WindowEndUtc });
    }
}
