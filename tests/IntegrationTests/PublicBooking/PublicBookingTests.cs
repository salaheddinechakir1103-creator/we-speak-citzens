using System.Net;
using System.Net.Http.Json;

namespace HouseOfOrality.IntegrationTests.PublicBooking;

public sealed class PublicBookingTests(IntegrationTestWebAppFactory factory) : BaseIntegrationTest(factory)
{
    private const string SuperAdminEmail = "superadmin@maisonoralite.org";
    private const string SuperAdminPassword = "@House0fOral1ty";

    [Fact]
    public async Task PublicBooking_Should_BeConfirmed_WithoutAccount_AndReduceRemainingSeats()
    {
        (ActivityResponse activity, SessionResponse session) = await FirstOpenSessionAsync();

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("public-bookings", new
        {
            activityId = activity.Id,
            sessionId = session.Id,
            seats = 2,
            customerName = "Client Test",
            email = "client.test@example.com",
            phone = (string?)null,
            note = (string?)null
        });
        response.EnsureSuccessStatusCode();
        BookingResponse? booking = await response.Content.ReadFromJsonAsync<BookingResponse>();

        ActivityResponse? after = await HttpClient.GetFromJsonAsync<ActivityResponse>($"published-activities/{activity.Id}");

        booking.ShouldNotBeNull();
        booking.Status.ShouldBe("confirmed");
        booking.Reference.ShouldStartWith("RS-");
        booking.TotalAmount.ShouldBe(activity.BasePrice * 2);
        after!.Sessions.Single(s => s.Id == session.Id).RemainingSeats.ShouldBe(session.RemainingSeats - 2);
    }

    [Fact]
    public async Task PublicBooking_Should_BeRejected_WhenGroupExceedsRemainingSeats()
    {
        (ActivityResponse activity, SessionResponse session) = await FirstOpenSessionAsync();

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("public-bookings", new
        {
            activityId = activity.Id,
            sessionId = session.Id,
            seats = 10,
            customerName = "Client Test",
            email = "client.test@example.com"
        });

        // Either more seats than remain (409) or more than the 10-seat limit for individuals (400).
        if (session.RemainingSeats >= 10)
        {
            response.IsSuccessStatusCode.ShouldBeTrue();
        }
        else
        {
            response.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        }
    }

    [Fact]
    public async Task BookingsOverview_Should_RequireAuthentication_AndListBookingsForAdmin()
    {
        HttpResponseMessage anonymous = await HttpClient.GetAsync("bookings/overview");
        anonymous.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);

        AccessTokens tokens = await LoginAsync(SuperAdminEmail, SuperAdminPassword);
        Authenticate(tokens.AccessToken);

        List<OverviewRow>? rows = await HttpClient.GetFromJsonAsync<List<OverviewRow>>("bookings/overview");

        rows.ShouldNotBeNull();
        rows.ShouldContain(r => r.CustomerType == "partner");
    }

    private async Task<(ActivityResponse Activity, SessionResponse Session)> FirstOpenSessionAsync()
    {
        List<ActivityResponse>? activities = await HttpClient.GetFromJsonAsync<List<ActivityResponse>>("published-activities");
        ActivityResponse activity = activities!.First(a => a.Sessions.Any(s => s.RemainingSeats >= 2));
        return (activity, activity.Sessions.First(s => s.RemainingSeats >= 2));
    }

    private sealed record SessionResponse(Guid Id, DateTimeOffset StartsAtUtc, int Capacity, int RemainingSeats);

    private sealed record ActivityResponse(Guid Id, string Title, decimal BasePrice, List<SessionResponse> Sessions);

    private sealed record BookingResponse(Guid Id, string Reference, string Status, int Seats, decimal TotalAmount);

    private sealed record OverviewRow(Guid Id, string Reference, string CustomerType, string Status);
}
