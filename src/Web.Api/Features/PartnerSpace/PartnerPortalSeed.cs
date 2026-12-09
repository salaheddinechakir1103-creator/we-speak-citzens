using System.Globalization;
using System.Text.Json;
using HouseOfOrality.Authentication;
using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using HouseOfOrality.Features.Bookings;
using HouseOfOrality.Features.Partnerships;
using HouseOfOrality.Features.Users;
using Microsoft.EntityFrameworkCore;

namespace HouseOfOrality.Features.PartnerSpace;

/// <summary>
/// Development data for the public catalogue and the partner portal: published workshops
/// with sessions, two partners with a contract, a login each, past bookings and invoices.
/// Each block is idempotent, so it can run on every start.
/// </summary>
internal static class PartnerPortalSeed
{
#pragma warning disable S2068
    private const string DefaultPartnerPassword = "Partenaire2026!";
#pragma warning restore S2068

    private static JsonDocument Empty => JsonDocument.Parse("{}");

    public static async Task SeedAsync(
        ApplicationDbContext context,
        IPasswordHasher passwordHasher,
        IConfiguration configuration,
        bool useDevelopmentPassword,
        ILogger logger,
        CancellationToken cancellationToken)
    {
        DateTimeOffset now = DateTimeOffset.UtcNow;

        if (!await context.Activities.AnyAsync(cancellationToken))
        {
            await SeedCatalogueAsync(context, now, cancellationToken);
            logger.LogInformation("Seed completed: published workshops and sessions.");
        }

        if (await context.Partners.AnyAsync(p => p.Code == "ATLAS-VOYAGES", cancellationToken))
        {
            return;
        }

        string? password = configuration["Seed:PartnerPassword"];
        if (string.IsNullOrWhiteSpace(password))
        {
            if (!useDevelopmentPassword)
            {
                return;
            }

            password = DefaultPartnerPassword;
        }

        List<ActivityInstance> sessions = await context.ActivityInstances
            .Include(i => i.Activity)
            .OrderBy(i => i.StartsAtUtc)
            .ToListAsync(cancellationToken);

        Partner atlas = AddPartner(context, now, new Partner
        {
            Code = "ATLAS-VOYAGES",
            LegalName = "Atlas Voyages SARL",
            TradeName = "Atlas Voyages",
            Kind = "Agence de voyages",
            ContactName = "Samira El Idrissi",
            ContactRole = "Responsable groupes",
            ContactEmail = "groupes@atlas-voyages.ma",
            Phone = "+212 5 24 43 21 00",
            TaxId = "001523478000091",
            Metadata = Empty
        });

        Partner lycee = AddPartner(context, now, new Partner
        {
            Code = "LYCEE-IBN-BATTOUTA",
            LegalName = "Lycée Ibn Battouta",
            TradeName = "Lycée Ibn Battouta",
            Kind = "Établissement scolaire",
            ContactName = "Youssef Amrani",
            ContactRole = "Professeur coordinateur",
            ContactEmail = "sorties@lycee-ibnbattouta.ma",
            Phone = "+212 5 24 88 10 20",
            TaxId = "002874512000047",
            Metadata = Empty
        });

        AddContract(context, atlas, "CTR-2026-ATLAS", now.AddMonths(-4), now.AddMonths(8),
            discount: 15m, quota: 200, creditLimit: 60000m, PaymentTerms.Invoice30Days,
            "Facturation à 30 jours fin de mois. Annulation sans frais jusqu'à 72 h avant la séance ; au-delà, 50 % du montant est facturé.");

        AddContract(context, lycee, "CTR-2026-LYCEE", now.AddMonths(-2), now.AddMonths(10),
            discount: 20m, quota: 40, creditLimit: 15000m, PaymentTerms.MonthlyInvoice,
            "Tarif éducatif. Un accompagnateur gratuit pour dix élèves. Facture mensuelle regroupant les sorties du mois.");

        AddUser(context, passwordHasher, atlas, "atlas-voyages@partenaires.maisonoralite.org", "Samira", "El Idrissi", password);
        AddUser(context, passwordHasher, lycee, "lycee-ibn-battouta@partenaires.maisonoralite.org", "Youssef", "Amrani", password);

        /* History: a few bookings on past and upcoming sessions, then the invoices that cover the past ones. */
        var past = sessions.Where(s => s.StartsAtUtc < now).ToList();
        var upcoming = sessions.Where(s => s.StartsAtUtc >= now).ToList();

        if (past.Count >= 3 && upcoming.Count >= 2)
        {
            AddBooking(context, atlas, past[0], 12, 15m, BookingStatus.Completed, BillingStatus.Settled, now.AddDays(-75), "PA-SEED-A001");
            AddBooking(context, atlas, past[2], 18, 15m, BookingStatus.Completed, BillingStatus.Invoiced, now.AddDays(-40), "PA-SEED-A002");
            AddBooking(context, atlas, upcoming[0], 6, 15m, BookingStatus.Confirmed, BillingStatus.ToInvoice, now.AddDays(-3), "PA-SEED-A003");
            AddBooking(context, lycee, past[1], 24, 20m, BookingStatus.Completed, BillingStatus.Invoiced, now.AddDays(-50), "PA-SEED-L001");
            AddBooking(context, lycee, upcoming[1], 10, 20m, BookingStatus.Confirmed, BillingStatus.ToInvoice, now.AddDays(-1), "PA-SEED-L002");

            AddInvoice(context, atlas, "FA-2026-0041", PeriodOf(past[0]), PriceOf(past[0], 12, 15m), now.AddDays(-60), 30, InvoiceStatus.Paid);
            AddInvoice(context, atlas, "FA-2026-0057", PeriodOf(past[2]), PriceOf(past[2], 18, 15m), now.AddDays(-20), 30, InvoiceStatus.Issued);
            AddInvoice(context, lycee, "FA-2026-0049", PeriodOf(past[1]), PriceOf(past[1], 24, 20m), now.AddDays(-45), 30, InvoiceStatus.Issued);
        }

        await context.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Seed completed: partner portal (2 partners, contracts, accounts, bookings, invoices).");
    }

    private static async Task SeedCatalogueAsync(ApplicationDbContext context, DateTimeOffset now, CancellationToken cancellationToken)
    {
        Dictionary<string, ActivityType> types = await context.ActivityTypes.ToDictionaryAsync(t => t.Code, cancellationToken);

        (string Type, string Slug, string Title, string Summary, int Hours, decimal Price, int Capacity, int[] Days)[] workshops =
        [
            ("ATELIER", "tissage-metier-vertical", "Tissage au métier vertical",
                "Montage de chaîne, nouage, lecture d'un motif de la vallée", 3, 250m, 20, [-70, -38, 6, 20, 34]),
            ("ATELIER", "poterie-vallee", "Poterie de la vallée",
                "Colombin, tournage, engobe et cuisson", 4, 300m, 25, [-55, 9, 23, 37]),
            ("ATELIER", "recueillir-un-recit", "Recueillir un récit",
                "Conduite d'entretien, prise de son, consentement et restitution", 5, 400m, 16, [12, 40]),
            ("ATELIER", "contes-pour-les-petits", "Contes pour les petits",
                "Écoute, reprise orale, fabrication d'un livret", 2, 80m, 30, [5, 19, 33]),
            ("MASTERCLASS", "gravure-sur-cuivre", "Masterclass gravure sur cuivre",
                "Traçage, ciselage, patine, avec un maître graveur de Taroudant", 3, 280m, 12, [15, 45])
        ];

        foreach ((string type, string slug, string title, string summary, int hours, decimal price, int capacity, int[] days) in workshops)
        {
            var activity = new Activity
            {
                Id = Guid.NewGuid(),
                ActivityTypeId = types[type].Id,
                ActivityType = types[type],
                Slug = slug,
                Title = title,
                Summary = summary,
                DefaultDuration = TimeSpan.FromHours(hours),
                BasePrice = price,
                Currency = "MAD",
                IsPublished = true,
                CreatedAtUtc = now,
                Metadata = Empty
            };

            foreach (int day in days)
            {
                DateTimeOffset start = new DateTimeOffset(now.Date, TimeSpan.Zero).AddDays(day).AddHours(day % 2 == 0 ? 9 : 14);
                activity.Instances.Add(new ActivityInstance
                {
                    Id = Guid.NewGuid(),
                    Name = $"{title} — {start:dd/MM}",
                    StartsAtUtc = start,
                    EndsAtUtc = start.AddHours(hours),
                    Capacity = capacity,
                    Activity = activity,
                    Metadata = Empty
                });
            }

            context.Activities.Add(activity);
        }

        await context.SaveChangesAsync(cancellationToken);
    }

    private static Partner AddPartner(ApplicationDbContext context, DateTimeOffset now, Partner partner)
    {
        partner.Id = Guid.NewGuid();
        partner.IsActive = true;
        partner.CreatedAtUtc = now;
        context.Partners.Add(partner);
        return partner;
    }

    private static void AddContract(
        ApplicationDbContext context, Partner partner, string number, DateTimeOffset from, DateTimeOffset to,
        decimal discount, int quota, decimal creditLimit, PaymentTerms terms, string conditions) =>
        context.Contracts.Add(new Contract
        {
            Id = Guid.NewGuid(),
            PartnerId = partner.Id,
            Partner = partner,
            ContractNumber = number,
            EffectiveFromUtc = from,
            EffectiveToUtc = to,
            Status = ContractStatus.Active,
            DiscountPercent = discount,
            AnnualSeatQuota = quota,
            CreditLimit = creditLimit,
            PaymentTerms = terms,
            Conditions = conditions,
            Metadata = Empty
        });

    private static void AddUser(
        ApplicationDbContext context, IPasswordHasher passwordHasher, Partner partner,
        string email, string firstName, string lastName, string password) =>
        context.Users.Add(new User
        {
            Id = Guid.NewGuid(),
            Email = email,
            FirstName = firstName,
            LastName = lastName,
            PasswordHash = passwordHasher.Hash(password),
            PartnerId = partner.Id
        });

    private static string PeriodOf(ActivityInstance session) =>
        $"Réservations de {session.StartsAtUtc.ToString("MMMM yyyy", CultureInfo.GetCultureInfo("fr-FR"))}";

    private static decimal PriceOf(ActivityInstance session, int seats, decimal discount)
    {
        decimal gross = session.Activity.BasePrice * seats;
        return gross - PartnerSpaceReads.Saving(gross, discount);
    }

    private static void AddBooking(
        ApplicationDbContext context, Partner partner, ActivityInstance session, int seats, decimal discount,
        BookingStatus status, BillingStatus billing, DateTimeOffset bookedAt, string reference)
    {
        decimal gross = session.Activity.BasePrice * seats;
        context.Bookings.Add(new Booking
        {
            Id = Guid.NewGuid(),
            ActivityInstanceId = session.Id,
            ActivityInstance = session,
            PartnerId = partner.Id,
            Partner = partner,
            Seats = seats,
            Status = status,
            BookedAtUtc = bookedAt,
            Reference = reference,
            GrossAmount = gross,
            DiscountPercent = discount,
            TotalAmount = gross - PartnerSpaceReads.Saving(gross, discount),
            BillingStatus = billing,
            Currency = session.Activity.Currency,
            Metadata = JsonDocument.Parse("""{"channel":"seed"}""")
        });
    }

    private static void AddInvoice(
        ApplicationDbContext context, Partner partner, string number, string period, decimal amountExclTax,
        DateTimeOffset issuedAt, int dueInDays, InvoiceStatus status)
    {
        const decimal vatRate = 20m;
        var issuedOn = DateOnly.FromDateTime(issuedAt.UtcDateTime);
        context.PartnerInvoices.Add(new PartnerInvoice
        {
            Id = Guid.NewGuid(),
            PartnerId = partner.Id,
            Partner = partner,
            Number = number,
            Period = period,
            AmountExclTax = amountExclTax,
            VatRate = vatRate,
            AmountInclTax = Math.Round(amountExclTax * (1 + vatRate / 100m), 2),
            IssuedOn = issuedOn,
            DueOn = issuedOn.AddDays(dueInDays),
            Status = status
        });
    }
}
