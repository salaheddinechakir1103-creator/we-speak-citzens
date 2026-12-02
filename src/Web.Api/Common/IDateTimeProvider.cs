namespace HouseOfOrality.Common;

public interface IDateTimeProvider
{
    DateTime UtcNow { get; }
}
