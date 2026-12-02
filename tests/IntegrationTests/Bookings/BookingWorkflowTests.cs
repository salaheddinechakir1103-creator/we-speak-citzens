using System.Net;
using System.Net.Http.Json;

namespace HouseOfOrality.IntegrationTests.Bookings;

public sealed class BookingWorkflowTests(IntegrationTestWebAppFactory factory) : BaseIntegrationTest(factory)
{
    private const string SuperAdminEmail = "superadmin@maisonoralite.org";
    private const string SuperAdminPassword = "@House0fOral1ty";

    [Fact]
    public async Task BulkBooking_Should_ConfirmAllLines_WithThePartnerDiscount()
    {
        await AuthenticateAsAdminAsync();
        Guid partnerId = await AtlasAsync();
        List<SessionRow> sessions = await OpenSessionsAsync(2, minSeats: 2);

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("bookings/bulk", new
        {
            partnerId,
            lines = sessions.Select(s => new { activityInstanceId = s.Id, seats = 2 }).ToList()
        });
        response.EnsureSuccessStatusCode();
        BulkResult? result = await response.Content.ReadFromJsonAsync<BulkResult>();

        result.ShouldNotBeNull();
        result.Count.ShouldBe(2);
        result.Seats.ShouldBe(4);
        decimal gross = sessions.Sum(s => s.BasePrice * 2);
        result.TotalAmount.ShouldBe(gross - Math.Round(gross * 0.15m, 2));
    }

    [Fact]
    public async Task BulkBooking_Should_SaveNothing_WhenOneLineDoesNotFit()
    {
        await AuthenticateAsAdminAsync();
        List<SessionRow> sessions = await OpenSessionsAsync(1, minSeats: 1);
        SessionRow session = sessions[0];

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("bookings/bulk", new
        {
            email = "groupe@example.com",
            customerName = "Groupe test",
            lines = new[]
            {
                new { activityInstanceId = session.Id, seats = 1 },
                new { activityInstanceId = session.Id, seats = session.RemainingSeats }
            }
        });

        response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await RemainingAsync(session.Id)).ShouldBe(session.RemainingSeats);
    }

    [Fact]
    public async Task ModifyBooking_Should_ChangeSeats_AndRecomputeTheAmount()
    {
        await AuthenticateAsAdminAsync();
        List<SessionRow> sessions = await OpenSessionsAsync(1, minSeats: 3);
        SessionRow session = sessions[0];

        HttpResponseMessage created = await HttpClient.PostAsJsonAsync("bookings/bulk", new
        {
            email = "modif@example.com",
            lines = new[] { new { activityInstanceId = session.Id, seats = 1 } }
        });
        BulkResult? bulk = await created.Content.ReadFromJsonAsync<BulkResult>();
        Guid bookingId = bulk!.Bookings[0].Id;

        HttpResponseMessage modified = await HttpClient.PutAsJsonAsync($"bookings/{bookingId}", new { seats = 3 });
        modified.EnsureSuccessStatusCode();
        Modified? result = await modified.Content.ReadFromJsonAsync<Modified>();

        result!.Seats.ShouldBe(3);
        result.TotalAmount.ShouldBe(session.BasePrice * 3);
        (await RemainingAsync(session.Id)).ShouldBe(session.RemainingSeats - 3);

        HttpResponseMessage cancelled = await HttpClient.PutAsync($"bookings/{bookingId}/cancel", null);
        cancelled.EnsureSuccessStatusCode();
        HttpResponseMessage afterCancel = await HttpClient.PutAsJsonAsync($"bookings/{bookingId}", new { seats = 2 });
        afterCancel.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Charts_Should_FollowTheAgreedJsonFormat()
    {
        HttpResponseMessage anonymous = await HttpClient.GetAsync("charts/revenue");
        anonymous.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);

        HttpResponseMessage popular = await HttpClient.GetAsync("charts/public/popular-activities");
        popular.StatusCode.ShouldBe(HttpStatusCode.OK);

        await AuthenticateAsAdminAsync();
        Chart? revenue = await HttpClient.GetFromJsonAsync<Chart>("charts/revenue?months=6");
        Chart? bookings = await HttpClient.GetFromJsonAsync<Chart>("charts/bookings");
        Chart? shop = await HttpClient.GetFromJsonAsync<Chart>("charts/shop-sales");
        Chart? occupancy = await HttpClient.GetFromJsonAsync<Chart>("charts/public/occupancy");

        revenue!.Type.ShouldBe("bar");
        revenue.Labels.Count.ShouldBe(6);
        revenue.Datasets.Count.ShouldBe(2);
        revenue.Datasets.ShouldAllBe(d => d.Data.Count == 6);
        bookings!.Type.ShouldBe("line");
        shop!.Labels.Count.ShouldBe(7);
        occupancy!.Datasets[0].Data.ShouldAllBe(v => v >= 0 && v <= 100);

        HttpResponseMessage invalid = await HttpClient.GetAsync("charts/revenue?months=99");
        invalid.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }

    private async Task AuthenticateAsAdminAsync()
    {
        AccessTokens tokens = await LoginAsync(SuperAdminEmail, SuperAdminPassword);
        Authenticate(tokens.AccessToken);
    }

    private async Task<Guid> AtlasAsync()
    {
        List<PartnerRow>? partners = await HttpClient.GetFromJsonAsync<List<PartnerRow>>("partners");
        return partners!.Single(p => p.LegalName.Contains("Atlas", StringComparison.Ordinal)).Id;
    }

    private async Task<List<SessionRow>> OpenSessionsAsync(int count, int minSeats)
    {
        List<ActivityRow>? activities = await HttpClient.GetFromJsonAsync<List<ActivityRow>>("published-activities");
        return activities!
            .SelectMany(a => a.Sessions
                .Where(s => s.RemainingSeats >= minSeats && s.StartsAtUtc > DateTimeOffset.UtcNow.AddDays(3))
                .Select(s => new SessionRow(s.Id, a.BasePrice, s.RemainingSeats)))
            .Take(count)
            .ToList();
    }

    private async Task<int> RemainingAsync(Guid sessionId)
    {
        List<ActivityRow>? activities = await HttpClient.GetFromJsonAsync<List<ActivityRow>>("published-activities");
        return activities!.SelectMany(a => a.Sessions).Single(s => s.Id == sessionId).RemainingSeats;
    }

    private sealed record PartnerRow(Guid Id, string LegalName);

    private sealed record SessionApi(Guid Id, DateTimeOffset StartsAtUtc, int Capacity, int RemainingSeats);

    private sealed record ActivityRow(Guid Id, decimal BasePrice, List<SessionApi> Sessions);

    private sealed record SessionRow(Guid Id, decimal BasePrice, int RemainingSeats);

    private sealed record BulkLine(Guid Id, string Reference, int Seats, decimal TotalAmount);

    private sealed record BulkResult(int Count, int Seats, decimal TotalAmount, List<BulkLine> Bookings);

    private sealed record Modified(Guid Id, int Seats, decimal TotalAmount, string Status);

    private sealed record Dataset(string Label, List<decimal> Data);

    private sealed record Chart(string Type, string Title, List<string> Labels, List<Dataset> Datasets);
}
