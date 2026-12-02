namespace HouseOfOrality.Common;

public static class RateLimitingPolicies
{
    public const string Authentication = "authentication";

    /// <summary>Renewing a session: every page load does it, and a refresh token
    /// cannot be guessed, so it gets a wider window than the login.</summary>
    public const string SessionRenewal = "session-renewal";
}
