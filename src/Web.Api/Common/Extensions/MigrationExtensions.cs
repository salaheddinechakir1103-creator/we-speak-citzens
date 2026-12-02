using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Common.Extensions;

public static class MigrationExtensions
{
    public static async Task ApplyMigrationsAsync(this IApplicationBuilder app, CancellationToken cancellationToken = default)
    {
        using IServiceScope scope = app.ApplicationServices.CreateScope();

        using ApplicationDbContext dbContext =
            scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        SeedService seedService = scope.ServiceProvider.GetRequiredService<SeedService>();

        await dbContext.Database.MigrateAsync(cancellationToken);

        await seedService.SeedAsync(cancellationToken);
    }
}
