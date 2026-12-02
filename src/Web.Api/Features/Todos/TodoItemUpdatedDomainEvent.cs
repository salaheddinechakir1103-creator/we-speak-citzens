using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Todos;

public sealed record TodoItemUpdatedDomainEvent(Guid TodoItemId) : IDomainEvent;
