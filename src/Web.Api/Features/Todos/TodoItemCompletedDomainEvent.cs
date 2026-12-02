using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Todos;

public sealed record TodoItemCompletedDomainEvent(Guid TodoItemId) : IDomainEvent;
