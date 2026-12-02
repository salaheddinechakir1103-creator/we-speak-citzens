using HouseOfOrality.Features.Partnerships;
using HouseOfOrality.Features.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.HasKey(u => u.Id);

        builder.HasIndex(u => u.Email).IsUnique();

        builder.HasOne<Partner>()
            .WithMany()
            .HasForeignKey(u => u.PartnerId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
