using HouseOfOrality.Features.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ActivityResourceConfiguration : IEntityTypeConfiguration<ActivityResource>
{
    public void Configure(EntityTypeBuilder<ActivityResource> builder)
    {
        builder.HasKey(x => new { x.ActivityId, x.ResourceId });

        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.ToTable(tableBuilder =>
            tableBuilder.HasCheckConstraint("CK_ActivityResource_SortOrder", "\"sort_order\" >= 0"));
    }
}
