using HouseOfOrality.Features.Bookings;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.UserId).HasMaxLength(450);
        builder.Property(x => x.Currency).HasMaxLength(3);
        builder.Property(x => x.TotalAmount).HasPrecision(18, 2);
        builder.Property(x => x.GrossAmount).HasPrecision(18, 2);
        builder.Property(x => x.DiscountPercent).HasPrecision(5, 2);
        builder.Property(x => x.Reference).HasMaxLength(32);
        builder.HasIndex(x => x.Reference).IsUnique();
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.ToTable(tableBuilder =>
            tableBuilder.HasCheckConstraint("CK_Booking_Requester", "\"user_id\" IS NOT NULL OR \"partner_id\" IS NOT NULL"));

        builder.HasOne(x => x.ActivityInstance)
            .WithMany(x => x.Bookings)
            .HasForeignKey(x => x.ActivityInstanceId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.HasOne(x => x.Partner)
            .WithMany(x => x.Bookings)
            .HasForeignKey(x => x.PartnerId)
            .OnDelete(DeleteBehavior.SetNull);

        builder.HasMany(x => x.Payments)
            .WithOne(x => x.Booking)
            .HasForeignKey(x => x.BookingId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
