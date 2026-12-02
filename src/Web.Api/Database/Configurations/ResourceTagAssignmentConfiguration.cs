using HouseOfOrality.Features.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ResourceTagAssignmentConfiguration : IEntityTypeConfiguration<ResourceTagAssignment>
{
    public void Configure(EntityTypeBuilder<ResourceTagAssignment> builder)
    {
        builder.HasKey(x => new { x.ResourceId, x.ResourceTagId });

        builder.Property(x => x.AssignedByUserId).HasMaxLength(450);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasOne(x => x.Tag)
            .WithMany(x => x.ResourceAssignments)
            .HasForeignKey(x => x.ResourceTagId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
