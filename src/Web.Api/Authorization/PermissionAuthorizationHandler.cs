using System.Security.Claims;
using HouseOfOrality.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.JsonWebTokens;

namespace HouseOfOrality.Authorization;

internal sealed class PermissionAuthorizationHandler : AuthorizationHandler<PermissionRequirement>
{
    private const string SuperAdminEmail = "superadmin@maisonoralite.org";

    protected override Task HandleRequirementAsync(
        AuthorizationHandlerContext context,
        PermissionRequirement requirement)
    {
        if (context.User is not { Identity.IsAuthenticated: true })
        {
            return Task.CompletedTask;
        }

        if (IsSuperAdmin(context.User))
        {
            context.Succeed(requirement);
            return Task.CompletedTask;
        }

        string permission = requirement.Permission.StartsWith("Permission:", StringComparison.Ordinal)
            ? requirement.Permission["Permission:".Length..]
            : requirement.Permission;

        if (context.User.HasClaim("Permission", permission))
        {
            context.Succeed(requirement);
        }

        return Task.CompletedTask;
    }

    private static bool IsSuperAdmin(ClaimsPrincipal principal)
    {
        string? email = principal.FindFirstValue(ClaimTypes.Email)
            ?? principal.FindFirstValue(JwtRegisteredClaimNames.Email);

        return string.Equals(email, SuperAdminEmail, StringComparison.OrdinalIgnoreCase);
    }
}
