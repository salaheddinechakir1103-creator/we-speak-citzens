using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Resources;

public static class ResourceErrors
{
    public static Error ResourceNotFound(Guid id) => Error.NotFound("Resources.NotFound", $"Resource with id '{id}' was not found.");
    public static Error ActivityNotFound(Guid id) => Error.NotFound("Resources.ActivityNotFound", $"Activity with id '{id}' was not found.");
    public static Error ResourceTagNotFound(Guid id) => Error.NotFound("Resources.TagNotFound", $"Resource tag with id '{id}' was not found.");
}
