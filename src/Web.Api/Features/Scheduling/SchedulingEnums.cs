namespace HouseOfOrality.Features.Scheduling;

public enum CalendarResourceType
{
    Room = 0,
    Staff = 1,
    Equipment = 2,
    Virtual = 3,
    Other = 4
}

public enum CalendarEventStatus
{
    Planned = 0,
    Confirmed = 1,
    Cancelled = 2,
    Completed = 3
}
