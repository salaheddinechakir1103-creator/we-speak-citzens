using HouseOfOrality.Features.Bookings;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class BookingPaymentConfiguration : IEntityTypeConfiguration<BookingPayment>
{
    public void Configure(EntityTypeBuilder<BookingPayment> builder)
    {
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Currency).HasMaxLength(3);
        builder.Property(x => x.ProviderReference).HasMaxLength(256);
        builder.Property(x => x.Amount).HasPrecision(18, 2);
        builder.Property(x => x.Metadata).HasJsonDocumentConversion();

        builder.HasIndex(x => x.ProviderReference);
    }
}
