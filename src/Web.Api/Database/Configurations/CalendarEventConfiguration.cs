using HouseOfOrality.Features.Scheduling;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class CalendarEventConfiguration : IEntityTypeConfiguration<CalendarEvent>
{
    public void Configure(EntityTypeBuilder<CalendarEvent> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Subject).HasMaxLength(256);
        builder.Property(x => x.ExternalReference).HasMaxLength(256);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.ToTable(tableBuilder =>
            tableBuilder.HasCheckConstraint("CK_CalendarEvent_DateRange", "\"starts_at_utc\" < \"ends_at_utc\""));
    }
}
