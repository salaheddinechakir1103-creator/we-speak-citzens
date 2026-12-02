using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Todos;

public sealed record TodoItemCreatedDomainEvent(Guid TodoItemId) : IDomainEvent;
