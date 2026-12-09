using HouseOfOrality.Features.PartnerSpace;
using Microsoft.EntityFrameworkCore;
using HouseOfOrality.Database;
using System.Text.Json;
using HouseOfOrality.Authentication;
using HouseOfOrality.Authorization;
using HouseOfOrality.Features.Users;

namespace HouseOfOrality.Features.ActivityCatalogue;

public sealed class SeedService(
    ApplicationDbContext context,
    IPasswordHasher passwordHasher,
    IConfiguration configuration,
    IHostEnvironment environment,
    ILogger<SeedService> logger)
{
#pragma warning disable S2068
    private const string SuperAdminFirstName = "Super";
    private const string SuperAdminLastName = "Admin";
    private const string SuperAdminPassword = "@House0fOral1ty";
#pragma warning restore S2068

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        bool hasActivityTypes = await context.ActivityTypes.AnyAsync(cancellationToken);

        if (!hasActivityTypes)
        {
            DateTimeOffset createdAtUtc = DateTimeOffset.UtcNow;

            context.ActivityTypes.AddRange(
                new ActivityType
                {
                    Id = Guid.NewGuid(),
                    Code = "ATELIER",
                    Name = "Atelier",
                    IsActive = true,
                    CreatedAtUtc = createdAtUtc,
                    Metadata = JsonDocument.Parse("{}")
                },
                new ActivityType
                {
                    Id = Guid.NewGuid(),
                    Code = "MASTERCLASS",
                    Name = "Masterclass",
                    IsActive = true,
                    CreatedAtUtc = createdAtUtc,
                    Metadata = JsonDocument.Parse("{}")
                },
                new ActivityType
                {
                    Id = Guid.NewGuid(),
                    Code = "CHAMBRE",
                    Name = "Chambre",
                    IsActive = true,
                    CreatedAtUtc = createdAtUtc,
                    Metadata = JsonDocument.Parse("{}")
                },
                new ActivityType
                {
                    Id = Guid.NewGuid(),
                    Code = "TABLE",
                    Name = "Table",
                    IsActive = true,
                    CreatedAtUtc = createdAtUtc,
                    Metadata = JsonDocument.Parse("{}")
                },
                new ActivityType
                {
                    Id = Guid.NewGuid(),
                    Code = "CONFERENCE",
                    Name = "Conférence",
                    IsActive = true,
                    CreatedAtUtc = createdAtUtc,
                    Metadata = JsonDocument.Parse("{}")
                },
                new ActivityType
                {
                    Id = Guid.NewGuid(),
                    Code = "VISITE",
                    Name = "Visite",
                    IsActive = true,
                    CreatedAtUtc = createdAtUtc,
                    Metadata = JsonDocument.Parse("{}")
                });

            await context.SaveChangesAsync(cancellationToken);

            logger.LogInformation("Seed completed: inserted initial activity types.");
        }
        else
        {
            logger.LogInformation("Skipping seed: activity types already exist.");
        }

        string? adminPassword = configuration["Seed:AdminPassword"];
        if (string.IsNullOrWhiteSpace(adminPassword) && environment.IsDevelopment())
        {
            adminPassword = SuperAdminPassword;
        }

        if (!string.IsNullOrWhiteSpace(adminPassword) && !await context.Users.AnyAsync(
                u => u.Email == UserAccess.SuperAdminEmail, cancellationToken))
        {
            var superAdmin = new User
            {
                Id = Guid.NewGuid(),
                Email = UserAccess.SuperAdminEmail,
                FirstName = SuperAdminFirstName,
                LastName = SuperAdminLastName,
                PasswordHash = passwordHasher.Hash(adminPassword)
            };

            context.Users.Add(superAdmin);
            await context.SaveChangesAsync(cancellationToken);

            logger.LogInformation("Seed completed: SuperAdmin user created.");
        }

        await PartnerPortalSeed.SeedAsync(context, passwordHasher, configuration, environment.IsDevelopment(), logger, cancellationToken);
        await HouseOfOrality.Features.Shop.ShopSeed.SeedAsync(context, logger, cancellationToken);
    }
}
