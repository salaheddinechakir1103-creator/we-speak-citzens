using HouseOfOrality.Features.System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class AuditLogConfiguration : IEntityTypeConfiguration<AuditLog>
{
    public void Configure(EntityTypeBuilder<AuditLog> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Action).HasMaxLength(128);
        builder.Property(x => x.EntityName).HasMaxLength(128);
        builder.Property(x => x.EntityId).HasMaxLength(128);
        builder.Property(x => x.UserId).HasMaxLength(450);
        builder.Property(x => x.CorrelationId).HasMaxLength(128);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();
        builder.Property(x => x.Data).HasJsonDocumentConversion();

        builder.HasIndex(x => x.OccurredAtUtc);
        builder.HasIndex(x => new { x.EntityName, x.EntityId });
    }
}
