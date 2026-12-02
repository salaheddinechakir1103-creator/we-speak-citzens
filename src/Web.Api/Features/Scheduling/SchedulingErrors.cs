using HouseOfOrality.Common;

namespace HouseOfOrality.Features.Scheduling;

public static class SchedulingErrors
{
    public static Error CalendarResourceNotFound(Guid id) => Error.NotFound("CalendarResources.NotFound", $"Calendar resource with id '{id}' was not found.");
    public static Error CalendarEventNotFound(Guid id) => Error.NotFound("CalendarEvents.NotFound", $"Calendar event with id '{id}' was not found.");
}
