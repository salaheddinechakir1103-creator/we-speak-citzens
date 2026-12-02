using HouseOfOrality.Common;

namespace HouseOfOrality.Features.ActivityCatalogue;

public static class ActivityCatalogueErrors
{
    public static Error ActivityTypeNotFound(Guid id) => Error.NotFound("ActivityTypes.NotFound", $"Activity type with id '{id}' was not found.");
    public static Error ActivityNotFound(Guid id) => Error.NotFound("Activities.NotFound", $"Activity with id '{id}' was not found.");
    public static Error ActivityInstanceNotFound(Guid id) => Error.NotFound("ActivityInstances.NotFound", $"Activity instance with id '{id}' was not found.");
}
