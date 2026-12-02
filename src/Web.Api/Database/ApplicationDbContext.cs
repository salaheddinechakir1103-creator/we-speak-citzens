using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Common;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Partnerships;
using HouseOfOrality.Features.Resources;
using HouseOfOrality.Features.Scheduling;
using HouseOfOrality.Features.Shop;
using HouseOfOrality.Features.System;
using HouseOfOrality.Features.Todos;
using HouseOfOrality.Features.Users;

namespace HouseOfOrality.Database;

public sealed class ApplicationDbContext(
    DbContextOptions<ApplicationDbContext> options,
    IDomainEventsDispatcher domainEventsDispatcher)
    : DbContext(options)
{
    public DbSet<User> Users { get; set; }

    public DbSet<RefreshToken> RefreshTokens { get; set; }

    public DbSet<TodoItem> TodoItems { get; set; }

    public DbSet<ActivityType> ActivityTypes { get; set; }

    public DbSet<Activity> Activities { get; set; }

    public DbSet<ActivityInstance> ActivityInstances { get; set; }

    public DbSet<CalendarResource> CalendarResources { get; set; }

    public DbSet<CalendarEvent> CalendarEvents { get; set; }

    public DbSet<Booking> Bookings { get; set; }

    public DbSet<BookingPayment> BookingPayments { get; set; }

    public DbSet<Partner> Partners { get; set; }

    public DbSet<Contract> Contracts { get; set; }

    public DbSet<ContractQuota> ContractQuotas { get; set; }

    public DbSet<PartnerInvoice> PartnerInvoices { get; set; }

    public DbSet<ResourceCategory> ResourceCategories { get; set; }

    public DbSet<Resource> Resources { get; set; }

    public DbSet<ResourceTag> ResourceTags { get; set; }

    public DbSet<ResourceTagAssignment> ResourceTagAssignments { get; set; }

    public DbSet<ActivityResource> ActivityResources { get; set; }

    public DbSet<AuditLog> AuditLogs { get; set; }

    public DbSet<ProductCategory> ProductCategories { get; set; }

    public DbSet<Product> Products { get; set; }

    public DbSet<ShopOrder> ShopOrders { get; set; }

    public DbSet<ShopOrderLine> ShopOrderLines { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(ApplicationDbContext).Assembly);

        modelBuilder.HasDefaultSchema(Schemas.Default);
    }

    public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        // When should you publish domain events?
        //
        // 1. BEFORE calling SaveChangesAsync
        //     - domain events are part of the same transaction
        //     - immediate consistency
        // 2. AFTER calling SaveChangesAsync
        //     - domain events are a separate transaction
        //     - eventual consistency
        //     - handlers can fail

        List<IDomainEvent> domainEvents = ExtractDomainEvents();
        int result = await base.SaveChangesAsync(cancellationToken);

        await PublishDomainEventsAsync(domainEvents);

        return result;
    }

    private async Task PublishDomainEventsAsync(IEnumerable<IDomainEvent> domainEvents)
    {
        await domainEventsDispatcher.DispatchAsync(domainEvents);
    }

    private List<IDomainEvent> ExtractDomainEvents()
    {
        var domainEvents = ChangeTracker
            .Entries<Entity>()
            .Select(entry => entry.Entity)
            .SelectMany(entity =>
            {
                List<IDomainEvent> domainEvents = entity.DomainEvents;

                entity.ClearDomainEvents();

                return domainEvents;
            })
            .ToList();
        return domainEvents;
    }
}
