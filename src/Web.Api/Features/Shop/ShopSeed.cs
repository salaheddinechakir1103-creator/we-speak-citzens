using HouseOfOrality.Database;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.Shop;

/// <summary>
/// The Boutique MO shelves and pieces, as presented on the website mock-up.
/// Runs once: nothing is added when the catalogue already holds a category.
/// </summary>
internal static class ShopSeed
{
    private sealed record Piece(
        string Category, string Title, string Description, string Maker, string Materials,
        string Dimensions, string Variants, decimal Price, int Stock, string Delivery, string Image, bool Published);

    private static readonly string[] Categories = ["Éditions AWAL", "Objets et créations", "Textiles", "Bijoux", "Jeux"];

    private static readonly Piece[] Pieces =
    [
        new("Éditions AWAL", "Récits de la vallée d'Ounila", "Ouvrage broché, 232 pages, édition bilingue français / amazighe.",
            "Éditions AWAL", "Papier bouffant 90 g, couverture 300 g", "150 × 210 mm", "", 180, 42, "Retrait sur place ou expédition", "livreOuvert", true),
        new("Éditions AWAL", "Ce qu'un tapis dit du foyer", "Monographie reliée, 288 pages, 140 illustrations.",
            "Éditions AWAL", "Papier offset 120 g, reliure cousue", "200 × 260 mm", "", 320, 18, "Retrait sur place ou expédition", "motifTissu", true),
        new("Objets et créations", "Coupe en terre, atelier de Tamdakht", "Coupe tournée et engobée à la main. Chaque pièce est unique : les variations de cuisson font partie de l'objet.",
            "Youssef Amzil, Tamdakht", "Terre locale, engobe, cuisson au bois", "Ø 22 cm, h. 9 cm", "Engobe claire / engobe sombre", 240, 7, "Retrait sur place ou expédition (emballage renforcé)", "jarre", true),
        new("Jeux", "Le jeu des sept récits", "Album-jeu bilingue, sept récits et sept planches à illustrer.",
            "Éditions AWAL", "Carton 350 g, impression végétale", "210 × 210 mm", "", 120, 0, "Retrait sur place ou expédition", "atelierEnfants", true),
        new("Textiles", "Bande tissée, motif de la vallée", "Bande tissée au métier vertical par les tisserandes partenaires de la Maison. Motif à sept retours.",
            "Collectif de tisserandes de l'Ounila", "Laine filée main, teintures végétales", "180 × 32 cm", "Garance / indigo / naturel", 680, 4, "Retrait sur place ou expédition", "tissageDetail", true),
        new("Bijoux", "Fibule en argent, modèle d'Ounila", "Reprise d'un modèle relevé dans la collection de la Maison, réalisée par un atelier de Ouarzazate.",
            "Atelier Bouhali, Ouarzazate", "Argent 925", "9 cm", "", 950, 3, "Retrait sur place ou expédition assurée", "mainsGravure", true),
        new("Objets et créations", "Carnet de terrain", "Carnet cousu, papier ivoire, gabarit de grille d'entretien imprimé en fin de volume.",
            "Éditions AWAL", "Papier 100 g, couverture toilée", "120 × 190 mm", "Rouge MO / écru", 90, 56, "Retrait sur place ou expédition", "ecriture", true),
        new("Textiles", "Coussin, chaîne et trame", "Housse tissée main, fermeture par nouage, garnissage non fourni.",
            "Collectif de tisserandes de l'Ounila", "Laine et coton", "45 × 45 cm", "", 380, 11, "Retrait sur place ou expédition", "macrame", false)
    ];

    public static async Task SeedAsync(ApplicationDbContext context, ILogger logger, CancellationToken cancellationToken)
    {
        if (await context.ProductCategories.AnyAsync(cancellationToken))
        {
            return;
        }

        var categories = Categories
            .Select((name, i) => new ProductCategory { Id = Guid.NewGuid(), Name = name, SortOrder = i + 1 })
            .ToDictionary(c => c.Name);
        context.ProductCategories.AddRange(categories.Values);

        DateTimeOffset now = DateTimeOffset.UtcNow;
        context.Products.AddRange(Pieces.Select(p => new Product
        {
            Id = Guid.NewGuid(),
            CategoryId = categories[p.Category].Id,
            Title = p.Title,
            Description = p.Description,
            Maker = p.Maker,
            Materials = p.Materials,
            Dimensions = p.Dimensions,
            Variants = string.IsNullOrEmpty(p.Variants) ? null : p.Variants,
            Price = p.Price,
            Stock = p.Stock,
            DeliveryTerms = p.Delivery,
            PickupOnly = false,
            ImageKey = p.Image,
            IsPublished = p.Published,
            CreatedAtUtc = now
        }));

        await context.SaveChangesAsync(cancellationToken);
        logger.LogInformation("Seed completed: {Count} shop products created.", Pieces.Length);
    }
}
