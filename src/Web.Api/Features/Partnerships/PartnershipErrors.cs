using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Partnerships;

public static class PartnershipErrors
{
    public static Error PartnerNotFound(Guid id) => Error.NotFound("Partners.NotFound", $"Partner with id '{id}' was not found.");
    public static Error ContractNotFound(Guid id) => Error.NotFound("Contracts.NotFound", $"Contract with id '{id}' was not found.");
}
