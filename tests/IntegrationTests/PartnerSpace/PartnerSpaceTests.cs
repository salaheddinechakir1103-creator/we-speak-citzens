using System.Net;
using System.Net.Http.Json;

namespace HouseOfOrality.IntegrationTests.PartnerSpace;

public sealed class PartnerSpaceTests(IntegrationTestWebAppFactory factory) : BaseIntegrationTest(factory)
{
    // Seeded by PartnerPortalSeed on startup (the test host runs in Development).
    private const string AtlasEmail = "atlas-voyages@partenaires.maisonoralite.org";
    private const string PartnerPassword = "Partenaire2026!";

    [Fact]
    public async Task PublishedActivities_Should_BeReadable_WithoutAuthentication()
    {
        List<ActivityResponse>? activities = await HttpClient.GetFromJsonAsync<List<ActivityResponse>>("published-activities");

        activities.ShouldNotBeNull();
        activities.ShouldNotBeEmpty();
        activities.ShouldContain(a => a.Sessions.Count > 0);
    }

    [Fact]
    public async Task Login_Should_ReturnPartnerRole_ForPartnerAccount()
    {
        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("users/login", new { email = AtlasEmail, password = PartnerPassword });
        response.EnsureSuccessStatusCode();

        LoginResponse? login = await response.Content.ReadFromJsonAsync<LoginResponse>();

        login.ShouldNotBeNull();
        login.User.Roles.ShouldBe(["partenaire"]);
        login.User.PartnerId.ShouldNotBeNull();
    }

    [Fact]
    public async Task Profile_Should_ExposeContract_AndQuota()
    {
        await AuthenticateAsAtlasAsync();

        ProfileResponse? me = await HttpClient.GetFromJsonAsync<ProfileResponse>("partner-space/me");

        me.ShouldNotBeNull();
        me.TradeName.ShouldBe("Atlas Voyages");
        me.CanBook.ShouldBeTrue();
        me.Contract.ShouldNotBeNull();
        me.Contract.DiscountPercent.ShouldBe(15m);
        me.Quota.Total.ShouldBe(200);
        me.Quota.Used.ShouldBeGreaterThan(0);
    }

    [Fact]
    public async Task Quote_Should_ApplyContractDiscount()
    {
        await AuthenticateAsAtlasAsync();
        ActivityResponse activity = await FirstBookableActivityAsync();

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("partner-space/quote", new { activityId = activity.Id, seats = 10 });
        response.EnsureSuccessStatusCode();
        QuoteResponse? quote = await response.Content.ReadFromJsonAsync<QuoteResponse>();

        quote.ShouldNotBeNull();
        quote.GrossAmount.ShouldBe(activity.BasePrice * 10);
        quote.NetAmount.ShouldBe(quote.GrossAmount * 0.85m);
    }

    [Fact]
    public async Task Booking_Should_BeConfirmed_AndAppearInHistory()
    {
        await AuthenticateAsAtlasAsync();
        ActivityResponse activity = await FirstBookableActivityAsync();
        SessionResponse session = activity.Sessions.First(s => s.RemainingSeats >= 2);

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("partner-space/bookings", new
        {
            activityId = activity.Id,
            sessionId = session.Id,
            seats = 2,
            participantList = "Groupe test",
            note = (string?)null
        });
        response.EnsureSuccessStatusCode();
        CreatedBookingResponse? created = await response.Content.ReadFromJsonAsync<CreatedBookingResponse>();

        List<BookingResponse>? bookings = await HttpClient.GetFromJsonAsync<List<BookingResponse>>("partner-space/bookings");

        created.ShouldNotBeNull();
        created.Status.ShouldBe("confirmed");
        created.Reference.ShouldStartWith("PA-");
        bookings.ShouldNotBeNull();
        bookings.ShouldContain(b => b.Id == created.Id && b.BillingStatus == "toInvoice");
    }

    [Fact]
    public async Task Booking_Should_BeRejected_WhenSessionIsFull()
    {
        await AuthenticateAsAtlasAsync();
        ActivityResponse activity = await FirstBookableActivityAsync();
        SessionResponse session = activity.Sessions[0];

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("partner-space/bookings", new
        {
            activityId = activity.Id,
            sessionId = session.Id,
            seats = session.Capacity + 1
        });

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Invoices_Should_BeListed_ForThePartnerOnly()
    {
        await AuthenticateAsAtlasAsync();

        List<InvoiceResponse>? invoices = await HttpClient.GetFromJsonAsync<List<InvoiceResponse>>("partner-space/invoices");

        invoices.ShouldNotBeNull();
        invoices.Count.ShouldBe(2);
        invoices.ShouldAllBe(i => i.Number.StartsWith("FA-"));
    }

    [Fact]
    public async Task PartnerSpace_Should_BeForbidden_ForNonPartnerUser()
    {
        (_, AccessTokens tokens) = await RegisterAndLoginAsync();
        Authenticate(tokens.AccessToken);

        HttpResponseMessage response = await HttpClient.GetAsync("partner-space/me");

        response.StatusCode.ShouldBe(HttpStatusCode.Forbidden);
    }

    private async Task AuthenticateAsAtlasAsync()
    {
        AccessTokens tokens = await LoginAsync(AtlasEmail, PartnerPassword);
        Authenticate(tokens.AccessToken);
    }

    private async Task<ActivityResponse> FirstBookableActivityAsync()
    {
        List<ActivityResponse>? activities = await HttpClient.GetFromJsonAsync<List<ActivityResponse>>("published-activities");
        return activities!.First(a => a.Sessions.Any(s => s.RemainingSeats >= 2));
    }

    private sealed record SessionResponse(Guid Id, DateTimeOffset StartsAtUtc, int Capacity, int RemainingSeats);

    private sealed record ActivityResponse(Guid Id, string Title, decimal BasePrice, List<SessionResponse> Sessions);

    private sealed record UserResponse(Guid Id, Guid? PartnerId, List<string> Roles);

    private sealed record LoginResponse(string AccessToken, UserResponse User);

    private sealed record ContractResponse(decimal DiscountPercent, int AnnualSeatQuota, string PaymentTerms);

    private sealed record QuotaResponse(int Total, int Used, int Remaining, int Percentage, bool Exhausted);

    private sealed record ProfileResponse(Guid Id, string TradeName, bool CanBook, ContractResponse? Contract, QuotaResponse Quota);

    private sealed record QuoteResponse(decimal GrossAmount, decimal DiscountPercent, decimal NetAmount);

    private sealed record CreatedBookingResponse(Guid Id, string Reference, string Status, bool QuotaExceeded);

    private sealed record BookingResponse(Guid Id, string Reference, string BillingStatus, string Status);

    private sealed record InvoiceResponse(Guid Id, string Number, string Status);
}
