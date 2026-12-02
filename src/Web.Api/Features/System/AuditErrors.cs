using HouseOfOrality.Common;

namespace HouseOfOrality.Features.System;

public static class AuditErrors
{
    public static readonly Error InvalidDateRange = Error.Problem("AuditLogs.InvalidDateRange", "fromUtc must be earlier than toUtc.");
}
