using HouseOfOrality.Features.Users;

namespace HouseOfOrality.Authorization;

/// <summary>
/// Single place that decides which roles and permissions an account carries.
/// The token, the login response and the authorization handler all read from here.
/// </summary>
public static class UserAccess
{
    public const string SuperAdminEmail = "superadmin@maisonoralite.org";

    public const string AdminRole = "admin";
    public const string PartnerRole = "partenaire";

    public static bool IsSuperAdmin(User user) =>
        string.Equals(user.Email, SuperAdminEmail, StringComparison.OrdinalIgnoreCase);

    public static IReadOnlyList<string> Roles(User user)
    {
        if (IsSuperAdmin(user))
        {
            return [AdminRole];
        }

        return user.PartnerId.HasValue ? [PartnerRole] : [];
    }

    public static IReadOnlyList<string> Permissions(User user)
    {
        if (IsSuperAdmin(user))
        {
            return PermissionClaims.All;
        }

        if (user.PartnerId.HasValue)
        {
            return [.. PermissionClaims.SelfService, PermissionClaims.PartnerSpaceAccess];
        }

        return PermissionClaims.SelfService;
    }
}
