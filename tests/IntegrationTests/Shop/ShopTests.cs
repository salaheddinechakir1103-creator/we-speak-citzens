using System.Net;
using System.Net.Http.Json;

namespace HouseOfOrality.IntegrationTests.Shop;

public sealed class ShopTests(IntegrationTestWebAppFactory factory) : BaseIntegrationTest(factory)
{
    private const string SuperAdminEmail = "superadmin@maisonoralite.org";
    private const string SuperAdminPassword = "@House0fOral1ty";

    [Fact]
    public async Task Catalogue_Should_ListOnlyPublishedProducts_AndFilterByCategory()
    {
        List<Category>? categories = await HttpClient.GetFromJsonAsync<List<Category>>("product-categories");
        Page? all = await HttpClient.GetFromJsonAsync<Page>("products?pageSize=100");

        categories.ShouldNotBeNull();
        categories.Count.ShouldBe(5);
        all.ShouldNotBeNull();
        all.TotalCount.ShouldBe(7);
        all.Items.ShouldNotContain(p => p.Title == "Coussin, chaîne et trame");

        Category textiles = categories.Single(c => c.Name == "Textiles");
        Page? filtered = await HttpClient.GetFromJsonAsync<Page>($"products?categoryId={textiles.Id}");
        filtered!.Items.ShouldAllBe(p => p.CategoryId == textiles.Id);
        filtered.Items.Count.ShouldBe(1);

        Page? byPrice = await HttpClient.GetFromJsonAsync<Page>("products?sort=priceDesc&pageSize=3");
        byPrice!.Items[0].Price.ShouldBeGreaterThanOrEqualTo(byPrice.Items[1].Price);
    }

    [Fact]
    public async Task Product_Should_Return404_WhenUnknown()
    {
        HttpResponseMessage response = await HttpClient.GetAsync($"products/{Guid.NewGuid()}");

        response.StatusCode.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task PickupOrder_Should_TakeStock_AndBeFoundByReferenceAndEmail()
    {
        ProductSummary carnet = await ProductAsync("Carnet de terrain");

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("orders", Order("pickup", null, (carnet.Id, 2)));
        response.EnsureSuccessStatusCode();
        OrderView? order = await response.Content.ReadFromJsonAsync<OrderView>();

        order.ShouldNotBeNull();
        order.Reference.ShouldStartWith("BQ-");
        order.Subtotal.ShouldBe(carnet.Price * 2);
        order.ShippingCost.ShouldBe(0);
        order.PaymentStatus.ShouldBe("pending");
        (await ProductAsync("Carnet de terrain")).Stock.ShouldBe(carnet.Stock - 2);

        HttpResponseMessage found = await HttpClient.GetAsync($"orders/by-reference/{order.Reference}?email=CLIENT.BOUTIQUE@example.com");
        found.StatusCode.ShouldBe(HttpStatusCode.OK);

        HttpResponseMessage wrongEmail = await HttpClient.GetAsync($"orders/by-reference/{order.Reference}?email=other@example.com");
        wrongEmail.StatusCode.ShouldBe(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShippingOrder_Should_AddShippingCost_BelowThreshold_AndBePaidByCard()
    {
        ProductSummary carnet = await ProductAsync("Carnet de terrain");

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("orders", Order("shipping", "12 rue des Oasis, Ouarzazate", (carnet.Id, 1)));
        response.EnsureSuccessStatusCode();
        OrderView? order = await response.Content.ReadFromJsonAsync<OrderView>();

        order!.ShippingCost.ShouldBe(60);
        order.Total.ShouldBe(carnet.Price + 60);
        order.PaymentStatus.ShouldBe("paid");
    }

    [Fact]
    public async Task Order_Should_BeRejected_WhenStockIsShortOrSoldOut()
    {
        ProductSummary fibule = await ProductAsync("Fibule en argent, modèle d'Ounila");
        ProductSummary jeu = await ProductAsync("Le jeu des sept récits");

        HttpResponseMessage tooMany = await HttpClient.PostAsJsonAsync("orders", Order("pickup", null, (fibule.Id, fibule.Stock + 1)));
        HttpResponseMessage soldOut = await HttpClient.PostAsJsonAsync("orders", Order("pickup", null, (jeu.Id, 1)));

        tooMany.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        soldOut.StatusCode.ShouldBe(HttpStatusCode.Conflict);
        (await ProductAsync("Fibule en argent, modèle d'Ounila")).Stock.ShouldBe(fibule.Stock);
    }

    [Fact]
    public async Task Order_Should_BeRejected_WhenShippingHasNoAddress()
    {
        ProductSummary carnet = await ProductAsync("Carnet de terrain");

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("orders", Order("shipping", null, (carnet.Id, 1)));

        response.StatusCode.ShouldBe(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task AdminOrders_Should_RequireAuthentication_AndCancellingGivesStockBack()
    {
        HttpResponseMessage anonymous = await HttpClient.GetAsync("orders");
        anonymous.StatusCode.ShouldBe(HttpStatusCode.Unauthorized);

        ProductSummary carnet = await ProductAsync("Carnet de terrain");
        HttpResponseMessage placed = await HttpClient.PostAsJsonAsync("orders", Order("pickup", null, (carnet.Id, 3)));
        OrderView? order = await placed.Content.ReadFromJsonAsync<OrderView>();

        AccessTokens tokens = await LoginAsync(SuperAdminEmail, SuperAdminPassword);
        Authenticate(tokens.AccessToken);

        List<OrderView>? orders = await HttpClient.GetFromJsonAsync<List<OrderView>>("orders?status=toPrepare");
        orders.ShouldNotBeNull();
        orders.ShouldContain(o => o.Id == order!.Id);

        HttpResponseMessage shipped = await HttpClient.PutAsJsonAsync($"orders/{order!.Id}/status", new { status = "shipped" });
        shipped.StatusCode.ShouldBe(HttpStatusCode.BadRequest);

        HttpResponseMessage cancelled = await HttpClient.PutAsJsonAsync($"orders/{order.Id}/status", new { status = "cancelled" });
        cancelled.EnsureSuccessStatusCode();
        (await ProductAsync("Carnet de terrain")).Stock.ShouldBe(carnet.Stock);
    }

    private async Task<ProductSummary> ProductAsync(string title)
    {
        Page? page = await HttpClient.GetFromJsonAsync<Page>("products?pageSize=100");
        return page!.Items.Single(p => p.Title == title);
    }

    private static object Order(string fulfilment, string? address, params (Guid Id, int Quantity)[] lines) => new
    {
        customerName = "Client Boutique",
        email = "client.boutique@example.com",
        phone = (string?)null,
        fulfilment,
        shippingAddress = address,
        note = (string?)null,
        lines = lines.Select(l => new { productId = l.Id, quantity = l.Quantity }).ToList()
    };

    private sealed record Category(Guid Id, string Name, int ProductCount);

    private sealed record ProductSummary(Guid Id, string Title, decimal Price, int Stock, Guid CategoryId);

    private sealed record Page(List<ProductSummary> Items, int TotalCount);

    private sealed record OrderView(Guid Id, string Reference, decimal Subtotal, decimal ShippingCost, decimal Total, string PaymentStatus, string Status);
}
