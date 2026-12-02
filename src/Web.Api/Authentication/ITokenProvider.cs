using HouseOfOrality.Features.Users;

namespace HouseOfOrality.Authentication;

public interface ITokenProvider
{
    string Create(User user);

    string GenerateRefreshToken();
}
