using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Todos;

public sealed record TodoItemDeletedDomainEvent(Guid TodoItemId) : IDomainEvent;
