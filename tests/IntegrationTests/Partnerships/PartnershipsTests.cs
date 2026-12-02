using System.Net.Http.Json;
using System.Text.Json;
using HouseOfOrality.Database;
using HouseOfOrality.Features.ActivityCatalogue;
using Microsoft.Extensions.DependencyInjection;

namespace HouseOfOrality.IntegrationTests.Partnerships;

public sealed class PartnershipsTests(IntegrationTestWebAppFactory factory) : BaseIntegrationTest(factory)
{
    private const string SuperAdminEmail = "superadmin@maisonoralite.org";

    // Seeded by SeedService on startup (the test host runs in Development).
    private const string SuperAdminPassword = "@House0fOral1ty";

    [Fact]
    public async Task PartnerEndpoints_Should_Create_Get_And_UpdatePartner()
    {
        // Arrange
        await AuthenticateAsSuperAdminAsync();

        var createRequest = new
        {
            code = $"PART-{Guid.NewGuid():N}"[..16],
            legalName = "Association Partenaire",
            contactEmail = "partner@example.com",
            metadata = new Dictionary<string, object?> { ["segment"] = "education" }
        };

        // Act
        HttpResponseMessage createResponse = await HttpClient.PostAsJsonAsync("partners", createRequest);
        createResponse.EnsureSuccessStatusCode();
        CreateIdResponse? created = await createResponse.Content.ReadFromJsonAsync<CreateIdResponse>();

        HttpResponseMessage getResponse = await HttpClient.GetAsync($"partners/{created!.Id}");
        getResponse.EnsureSuccessStatusCode();
        PartnerResponse? partner = await getResponse.Content.ReadFromJsonAsync<PartnerResponse>();

        var updateRequest = new
        {
            legalName = "Association Partenaire Mise à Jour",
            contactEmail = "updated.partner@example.com",
            metadata = new Dictionary<string, object?> { ["segment"] = "culture" }
        };

        HttpResponseMessage updateResponse = await HttpClient.PutAsJsonAsync($"partners/{created.Id}", updateRequest);
        updateResponse.EnsureSuccessStatusCode();

        HttpResponseMessage updatedGetResponse = await HttpClient.GetAsync($"partners/{created.Id}");
        updatedGetResponse.EnsureSuccessStatusCode();
        PartnerResponse? updatedPartner = await updatedGetResponse.Content.ReadFromJsonAsync<PartnerResponse>();

        // Assert
        partner.ShouldNotBeNull();
        partner.Id.ShouldBe(created.Id);
        partner.LegalName.ShouldBe("Association Partenaire");
        partner.ContactEmail.ShouldBe("partner@example.com");
        partner.Metadata.GetProperty("segment").GetString().ShouldBe("education");

        updatedPartner.ShouldNotBeNull();
        updatedPartner.LegalName.ShouldBe("Association Partenaire Mise à Jour");
        updatedPartner.ContactEmail.ShouldBe("updated.partner@example.com");
        updatedPartner.Metadata.GetProperty("segment").GetString().ShouldBe("culture");
    }

    [Fact]
    public async Task ContractEndpoints_Should_Create_Get_Update_And_ListQuotas()
    {
        // Arrange
        await AuthenticateAsSuperAdminAsync();

        Guid partnerId = await CreatePartnerAsync();
        Guid activityTypeId = await CreateActivityTypeAsync();

        var createContractRequest = new
        {
            partnerId,
            contractNumber = $"CTR-{Guid.NewGuid():N}"[..18],
            effectiveFromUtc = DateTimeOffset.UtcNow,
            effectiveToUtc = DateTimeOffset.UtcNow.AddMonths(6),
            metadata = new Dictionary<string, object?> { ["tier"] = "gold" }
        };

        // Act
        HttpResponseMessage createContractResponse = await HttpClient.PostAsJsonAsync("contracts", createContractRequest);
        createContractResponse.EnsureSuccessStatusCode();
        CreateIdResponse? createdContract = await createContractResponse.Content.ReadFromJsonAsync<CreateIdResponse>();

        HttpResponseMessage getContractResponse = await HttpClient.GetAsync($"contracts/{createdContract!.Id}");
        getContractResponse.EnsureSuccessStatusCode();
        ContractResponse? contract = await getContractResponse.Content.ReadFromJsonAsync<ContractResponse>();

        var updateContractRequest = new
        {
            contractNumber = $"CTR-UPD-{Guid.NewGuid():N}"[..18],
            effectiveFromUtc = DateTimeOffset.UtcNow.AddDays(-2),
            effectiveToUtc = DateTimeOffset.UtcNow.AddMonths(12),
            metadata = new Dictionary<string, object?> { ["tier"] = "platinum" }
        };

        HttpResponseMessage updateContractResponse = await HttpClient.PutAsJsonAsync($"contracts/{createdContract.Id}", updateContractRequest);
        updateContractResponse.EnsureSuccessStatusCode();

        var quotaRequest = new
        {
            activityTypeId,
            maxBookings = 10,
            maxSeats = 50,
            windowStartUtc = DateTimeOffset.UtcNow,
            windowEndUtc = DateTimeOffset.UtcNow.AddMonths(1),
            metadata = new Dictionary<string, object?> { ["season"] = "winter" }
        };

        HttpResponseMessage createQuotaResponse = await HttpClient.PostAsJsonAsync($"contracts/{createdContract.Id}/quotas", quotaRequest);
        createQuotaResponse.EnsureSuccessStatusCode();

        HttpResponseMessage getUpdatedContractResponse = await HttpClient.GetAsync($"contracts/{createdContract.Id}");
        getUpdatedContractResponse.EnsureSuccessStatusCode();
        ContractResponse? updatedContract = await getUpdatedContractResponse.Content.ReadFromJsonAsync<ContractResponse>();

        HttpResponseMessage getQuotasResponse = await HttpClient.GetAsync($"contracts/{createdContract.Id}/quotas");
        getQuotasResponse.EnsureSuccessStatusCode();
        List<ContractQuotaResponse>? quotas = await getQuotasResponse.Content.ReadFromJsonAsync<List<ContractQuotaResponse>>();

        // Assert
        contract.ShouldNotBeNull();
        contract.Id.ShouldBe(createdContract.Id);
        contract.PartnerId.ShouldBe(partnerId);
        contract.Metadata.GetProperty("tier").GetString().ShouldBe("gold");

        updatedContract.ShouldNotBeNull();
        updatedContract.ContractNumber.ShouldBe(updateContractRequest.contractNumber);
        updatedContract.Metadata.GetProperty("tier").GetString().ShouldBe("platinum");

        quotas.ShouldNotBeNull();
        quotas.Count.ShouldBe(1);
        quotas[0].ContractId.ShouldBe(createdContract.Id);
        quotas[0].ActivityTypeId.ShouldBe(activityTypeId);
        quotas[0].ActivityTypeName.ShouldBe("Atelier Conte");
        quotas[0].MaxBookings.ShouldBe(10);
        quotas[0].MaxSeats.ShouldBe(50);
    }

    private async Task AuthenticateAsSuperAdminAsync()
    {
        var registerRequest = new
        {
            email = SuperAdminEmail,
            firstName = "Super",
            lastName = "Admin",
            password = SuperAdminPassword
        };

        HttpResponseMessage registerResponse = await HttpClient.PostAsJsonAsync("users/register", registerRequest);
        if (!registerResponse.IsSuccessStatusCode)
        {
            registerResponse.Dispose();
        }

        AccessTokens tokens = await LoginAsync(SuperAdminEmail, SuperAdminPassword);
        Authenticate(tokens.AccessToken);
    }

    private async Task<Guid> CreatePartnerAsync()
    {
        var request = new
        {
            code = $"PART-{Guid.NewGuid():N}"[..16],
            legalName = "Partenaire Contrat",
            contactEmail = "contract.partner@example.com",
            metadata = new Dictionary<string, object?>()
        };

        HttpResponseMessage response = await HttpClient.PostAsJsonAsync("partners", request);
        response.EnsureSuccessStatusCode();

        CreateIdResponse? created = await response.Content.ReadFromJsonAsync<CreateIdResponse>();
        return created!.Id;
    }

    private async Task<Guid> CreateActivityTypeAsync()
    {
        using IServiceScope scope = Factory.Services.CreateScope();
        ApplicationDbContext context = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        var activityType = new ActivityType
        {
            Id = Guid.NewGuid(),
            Code = $"ACT-{Guid.NewGuid():N}"[..16],
            Name = "Atelier Conte",
            Description = "Type d'activité pour les partenaires",
            IsActive = true,
            CreatedAtUtc = DateTimeOffset.UtcNow,
            Metadata = JsonDocument.Parse("{}")
        };

        context.ActivityTypes.Add(activityType);
        await context.SaveChangesAsync();

        return activityType.Id;
    }

    private sealed record CreateIdResponse(Guid Id);

    private sealed record PartnerResponse(
        Guid Id,
        string Code,
        string LegalName,
        string? ContactEmail,
        bool IsActive,
        DateTimeOffset CreatedAtUtc,
        JsonElement Metadata);

    private sealed record ContractResponse(
        Guid Id,
        Guid PartnerId,
        string ContractNumber,
        int Status,
        DateTimeOffset EffectiveFromUtc,
        DateTimeOffset? EffectiveToUtc,
        JsonElement Metadata);

    private sealed record ContractQuotaResponse(
        Guid Id,
        Guid ContractId,
        Guid ActivityTypeId,
        string ActivityTypeName,
        int MaxBookings,
        int MaxSeats,
        DateTimeOffset WindowStartUtc,
        DateTimeOffset WindowEndUtc);
}
