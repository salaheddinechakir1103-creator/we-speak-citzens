using Npgsql;

namespace HouseOfOrality.Database;

/// <summary>
/// Reads the database connection string. Hosting providers (Render, Neon, Heroku…)
/// hand it out as a URL — postgresql://user:password@host:port/database — which
/// Npgsql does not read: it is turned into the key=value form here.
/// </summary>
public static class DatabaseConnection
{
    public static string? Read(IConfiguration configuration) =>
        Normalize(configuration.GetConnectionString("Database"));

    public static string? Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)
            || !(value.StartsWith("postgres://", StringComparison.OrdinalIgnoreCase)
                 || value.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase)))
        {
            return value;
        }

        var uri = new Uri(value);
        string[] credentials = uri.UserInfo.Split(':', 2);
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.IsDefaultPort || uri.Port <= 0 ? 5432 : uri.Port,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(credentials[0]),
            Password = credentials.Length > 1 ? Uri.UnescapeDataString(credentials[1]) : null
        };

        // ?sslmode=require (Neon) and friends.
        foreach (string pair in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            string[] kv = pair.Split('=', 2);
            if (kv.Length == 2 && kv[0].Equals("sslmode", StringComparison.OrdinalIgnoreCase)
                && Enum.TryParse(kv[1], ignoreCase: true, out SslMode mode))
            {
                builder.SslMode = mode;
            }
        }

        return builder.ConnectionString;
    }
}
