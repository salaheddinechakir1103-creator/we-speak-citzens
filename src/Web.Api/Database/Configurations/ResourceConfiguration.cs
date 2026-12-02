using HouseOfOrality.Features.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ResourceConfiguration : IEntityTypeConfiguration<Resource>
{
    public void Configure(EntityTypeBuilder<Resource> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).HasMaxLength(256);
        builder.Property(x => x.FilePath).HasMaxLength(2048);
        builder.Property(x => x.MimeType).HasMaxLength(256);
        builder.Property(x => x.UploadedByUserId).HasMaxLength(450);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasIndex(x => x.FilePath).IsUnique();

        builder.HasMany(x => x.TagAssignments)
            .WithOne(x => x.Resource)
            .HasForeignKey(x => x.ResourceId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(x => x.ActivityResources)
            .WithOne(x => x.Resource)
            .HasForeignKey(x => x.ResourceId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
