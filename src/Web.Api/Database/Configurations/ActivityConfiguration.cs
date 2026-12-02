using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Resources;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ActivityConfiguration : IEntityTypeConfiguration<Activity>
{
    public void Configure(EntityTypeBuilder<Activity> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Slug).HasMaxLength(200);
        builder.Property(x => x.Title).HasMaxLength(256);
        builder.Property(x => x.Summary).HasMaxLength(2048);
        builder.Property(x => x.DefaultDuration);
        builder.Property(x => x.BasePrice).HasPrecision(18, 2);
        builder.Property(x => x.Currency).HasMaxLength(3);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasIndex(x => x.Slug).IsUnique();

        builder.HasMany(x => x.Instances)
            .WithOne(x => x.Activity)
            .HasForeignKey(x => x.ActivityId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(x => x.ActivityResources)
            .WithOne(x => x.Activity)
            .HasForeignKey(x => x.ActivityId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
