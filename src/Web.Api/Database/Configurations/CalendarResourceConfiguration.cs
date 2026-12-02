using HouseOfOrality.Features.Scheduling;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class CalendarResourceConfiguration : IEntityTypeConfiguration<CalendarResource>
{
    public void Configure(EntityTypeBuilder<CalendarResource> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).HasMaxLength(256);
        builder.Property(x => x.TimeZoneId).HasMaxLength(128);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasMany(x => x.Events)
            .WithOne(x => x.CalendarResource)
            .HasForeignKey(x => x.CalendarResourceId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
