namespace Portal.Api.Models;

public sealed record LoginRequest(string Username, string Password);

public sealed record CreateUserRequest(string Username, string Password, string Role);

public sealed record PortalUserSummary(string Id, string Username, IList<string> Roles);

public static class PortalRoles
{
    public const string Admin = "Admin";

    public static readonly string[] Assignable = [Admin, "Manager", "User"];
}
