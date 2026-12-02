using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Users;

public sealed record UserRegisteredDomainEvent(Guid UserId, string Email) : IDomainEvent;
