using HouseOfOrality.Database;

namespace HouseOfOrality.UnitTests.Database;

public sealed class DatabaseConnectionTests
{
    [Fact]
    public void Normalize_Should_TurnAHostingUrlIntoKeyValues()
    {
        string? result = DatabaseConnection.Normalize("postgresql://wsc:p%40ss@db.example.com/wsc_db?sslmode=require");

        result.ShouldNotBeNull();
        result.ShouldContain("Host=db.example.com");
        result.ShouldContain("Port=5432");
        result.ShouldContain("Database=wsc_db");
        result.ShouldContain("Username=wsc");
        result.ShouldContain("Password=p@ss");
        result.ShouldContain("SSL Mode=Require");
    }

    [Fact]
    public void Normalize_Should_LeaveAKeyValueStringUntouched()
    {
        const string value = "Host=localhost;Port=5432;Database=db;Username=u;Password=p";

        DatabaseConnection.Normalize(value).ShouldBe(value);
    }
}
