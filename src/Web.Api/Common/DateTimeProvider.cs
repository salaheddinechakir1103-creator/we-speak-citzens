using HouseOfOrality.Common;

namespace HouseOfOrality.Common;

internal sealed class DateTimeProvider : IDateTimeProvider
{
    public DateTime UtcNow => DateTime.UtcNow;
}
