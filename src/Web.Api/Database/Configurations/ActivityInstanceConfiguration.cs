using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Scheduling;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ActivityInstanceConfiguration : IEntityTypeConfiguration<ActivityInstance>
{
    public void Configure(EntityTypeBuilder<ActivityInstance> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).HasMaxLength(256);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.ToTable(tableBuilder =>
            tableBuilder.HasCheckConstraint("CK_ActivityInstance_DateRange", "\"starts_at_utc\" < \"ends_at_utc\""));

        builder.HasOne(x => x.CalendarEvent)
            .WithOne(x => x.ActivityInstance)
            .HasForeignKey<ActivityInstance>(x => x.CalendarEventId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasIndex(x => x.CalendarEventId).IsUnique();
    }
}
