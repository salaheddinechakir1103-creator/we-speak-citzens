using HouseOfOrality.Authorization;

namespace HouseOfOrality.Features.Users;

public sealed record AccessTokensResponse(string AccessToken, string RefreshToken, UserSessionResponse User)
{
    public static AccessTokensResponse For(User user, string accessToken, string refreshToken) =>
        new(accessToken, refreshToken, new UserSessionResponse(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName,
            user.PartnerId,
            UserAccess.Roles(user),
            UserAccess.Permissions(user)));
}

/// <summary>The connected account as the front needs it to pick an audience (back-office or partner portal).</summary>
public sealed record UserSessionResponse(
    Guid Id,
    string Email,
    string FirstName,
    string LastName,
    Guid? PartnerId,
    IReadOnlyList<string> Roles,
    IReadOnlyList<string> Permissions);
