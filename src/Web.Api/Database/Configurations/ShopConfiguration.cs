using HouseOfOrality.Features.Shop;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HouseOfOrality.Database.Configurations;

internal sealed class ProductCategoryConfiguration : IEntityTypeConfiguration<ProductCategory>
{
    public void Configure(EntityTypeBuilder<ProductCategory> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Name).HasMaxLength(120);
        builder.HasIndex(x => x.Name).IsUnique();
    }
}

internal sealed class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Title).HasMaxLength(200);
        builder.Property(x => x.Description).HasMaxLength(4000);
        builder.Property(x => x.Maker).HasMaxLength(200);
        builder.Property(x => x.Materials).HasMaxLength(400);
        builder.Property(x => x.Dimensions).HasMaxLength(120);
        builder.Property(x => x.Variants).HasMaxLength(400);
        builder.Property(x => x.DeliveryTerms).HasMaxLength(200);
        builder.Property(x => x.ImageKey).HasMaxLength(120);
        builder.Property(x => x.Price).HasPrecision(18, 2);

        builder.ToTable(t => t.HasCheckConstraint("CK_Product_Stock", "\"stock\" >= 0"));

        builder.HasOne(x => x.Category)
            .WithMany(x => x.Products)
            .HasForeignKey(x => x.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

internal sealed class ShopOrderConfiguration : IEntityTypeConfiguration<ShopOrder>
{
    public void Configure(EntityTypeBuilder<ShopOrder> builder)
    {
        builder.ToTable("shop_orders");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Reference).HasMaxLength(32);
        builder.HasIndex(x => x.Reference).IsUnique();
        builder.Property(x => x.CustomerName).HasMaxLength(200);
        builder.Property(x => x.Email).HasMaxLength(320);
        builder.Property(x => x.Phone).HasMaxLength(40);
        builder.Property(x => x.ShippingAddress).HasMaxLength(1000);
        builder.Property(x => x.CustomerNote).HasMaxLength(2000);
        builder.Property(x => x.Subtotal).HasPrecision(18, 2);
        builder.Property(x => x.ShippingCost).HasPrecision(18, 2);
        builder.Property(x => x.Total).HasPrecision(18, 2);

        builder.HasMany(x => x.Lines)
            .WithOne(x => x.Order)
            .HasForeignKey(x => x.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

internal sealed class ShopOrderLineConfiguration : IEntityTypeConfiguration<ShopOrderLine>
{
    public void Configure(EntityTypeBuilder<ShopOrderLine> builder)
    {
        builder.ToTable("shop_order_lines");
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Title).HasMaxLength(200);
        builder.Property(x => x.UnitPrice).HasPrecision(18, 2);
    }
}
