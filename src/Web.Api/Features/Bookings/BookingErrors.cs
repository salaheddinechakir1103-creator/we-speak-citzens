using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Bookings;

public static class BookingErrors
{
    public static Error BookingNotFound(Guid id) => Error.NotFound("Bookings.NotFound", $"Booking with id '{id}' was not found.");
    public static Error PartnerNotFound(Guid id) => Error.NotFound("Bookings.PartnerNotFound", $"Partner with id '{id}' was not found.");
    public static Error ContractNotFound(Guid id) => Error.NotFound("Bookings.ContractNotFound", $"Contract with id '{id}' was not found.");
}
