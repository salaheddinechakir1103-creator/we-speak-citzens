using System.Net;
using System.Net.Http.Json;

namespace HouseOfOrality.IntegrationTests.Shop;

public sealed class ShopManagementTests(IntegrationTestWebAppFactory factory) : BaseIntegrationTest(factory)
{
    [Fact]
    public async Task Admin_Should_SeeUnpublishedProducts_AndPublishOne()
    {
        HttpResponseMessage anonymous = await HttpClient.GetAsync("products/manage");
        anonymous.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);

        AccessTokens tokens = await LoginAsync("superadmin@maisonoralite.org", "@House0fOral1ty");
        Authenticate(tokens.AccessToken);

        List<Managed>? all = await HttpClient.GetFromJsonAsync<List<Managed>>("products/manage");
        all.ShouldNotBeNull();
        Managed draft = all.Single(p => p.Title == "Coussin, chaîne et trame");
        draft.IsPublished.ShouldBeFalse();

        HttpResponseMessage saved = await HttpClient.PutAsJsonAsync($"products/{draft.Id}", draft with { IsPublished = true, Stock = 12 });
        saved.StatusCode.ShouldBe(HttpStatusCode.NoContent);

        HttpResponseMessage visible = await HttpClient.GetAsync($"products/{draft.Id}");
        visible.StatusCode.ShouldBe(HttpStatusCode.OK);

        // Put the shelf back as it was for the other tests.
        await HttpClient.PutAsJsonAsync($"products/{draft.Id}", draft);
    }

    private sealed record Managed(
        Guid Id, Guid CategoryId, string Title, string Maker, decimal Price, int Stock,
        string? Description, string? Materials, string? Dimensions, string? Variants,
        string? DeliveryTerms, bool PickupOnly, string? ImageKey, bool IsPublished);
}
