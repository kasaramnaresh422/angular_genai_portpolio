using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Portal.Api.Data;
using Portal.Api.Models;

var builder = WebApplication.CreateBuilder(args);
var cookieSecurePolicy = builder.Environment.IsDevelopment()
    ? CookieSecurePolicy.SameAsRequest
    : CookieSecurePolicy.Always;

builder.Services.AddDbContext<PortalDbContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("Auth")
        ?? $"Data Source={Path.Combine(builder.Environment.ContentRootPath, "portal-auth.db")}"));

builder.Services
    .AddIdentity<IdentityUser, IdentityRole>(options =>
    {
        options.User.RequireUniqueEmail = false;
        options.Password.RequiredLength = 12;
        options.Password.RequireDigit = true;
        options.Password.RequireLowercase = true;
        options.Password.RequireUppercase = true;
        options.Password.RequireNonAlphanumeric = true;
        options.Lockout.AllowedForNewUsers = true;
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
    })
    .AddEntityFrameworkStores<PortalDbContext>()
    .AddDefaultTokenProviders();

builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.Name = "KnowFlow.Admin";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = cookieSecurePolicy;
    options.ExpireTimeSpan = TimeSpan.FromHours(8);
    options.SlidingExpiration = false;
    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-XSRF-TOKEN";
    options.Cookie.Name = "XSRF-TOKEN";
    options.Cookie.HttpOnly = false;
    options.Cookie.Path = "/";
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = cookieSecurePolicy;
});

builder.Services.AddAuthorization();
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("login", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 10,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
    options.AddPolicy("registration", context =>
        RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromHours(1),
                QueueLimit = 0
            }));
});

var app = builder.Build();

await InitializeDatabaseAsync(app.Services, app.Configuration, app.Logger);

app.UseRouting();
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/api/health", () => Results.Ok(new { status = "ok" }));

app.MapGet("/api/auth/csrf", (IAntiforgery antiforgery, HttpContext context) =>
{
    antiforgery.GetAndStoreTokens(context);
    return Results.NoContent();
});

app.MapPost("/api/auth/register", async (
    RegisterRequest request,
    HttpContext context,
    IAntiforgery antiforgery,
    UserManager<IdentityUser> userManager) =>
{
    var csrfError = await ValidateAntiforgeryAsync(antiforgery, context);
    if (csrfError is not null)
    {
        return csrfError;
    }

    var username = request.Username?.Trim();
    if (string.IsNullOrWhiteSpace(username) || username.Length is < 3 or > 64 || string.IsNullOrEmpty(request.Password))
    {
        return Results.BadRequest(new { message = "Enter a username between 3 and 64 characters and a password." });
    }

    var user = new IdentityUser { UserName = username };
    var createResult = await userManager.CreateAsync(user, request.Password);
    if (!createResult.Succeeded)
    {
        var errors = createResult.Errors
            .GroupBy(error => error.Code)
            .ToDictionary(group => group.Key, group => group.Select(error => error.Description).ToArray());
        return Results.ValidationProblem(errors);
    }

    var roleResult = await userManager.AddToRoleAsync(user, PortalRoles.User);
    if (!roleResult.Succeeded)
    {
        await userManager.DeleteAsync(user);
        return Results.Problem("The account could not be assigned its role.", statusCode: StatusCodes.Status500InternalServerError);
    }

    return Results.Ok(await ToPortalUserAsync(user, userManager));
})
.RequireRateLimiting("registration");

app.MapPost("/api/auth/login", async (
    LoginRequest request,
    HttpContext context,
    IAntiforgery antiforgery,
    SignInManager<IdentityUser> signInManager,
    UserManager<IdentityUser> userManager) =>
{
    var csrfError = await ValidateAntiforgeryAsync(antiforgery, context);
    if (csrfError is not null)
    {
        return csrfError;
    }

    if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrEmpty(request.Password))
    {
        return Results.BadRequest(new { message = "Username and password are required." });
    }

    var username = request.Username.Trim();
    var signIn = await signInManager.PasswordSignInAsync(username, request.Password, false, true);
    if (signIn.IsLockedOut)
    {
        return Results.Json(new { message = "Too many failed attempts. Try again later." }, statusCode: StatusCodes.Status423Locked);
    }

    if (!signIn.Succeeded)
    {
        return Results.Unauthorized();
    }

    var user = await userManager.FindByNameAsync(username);
    if (user is null ||
        (!await userManager.IsInRoleAsync(user, PortalRoles.Admin) &&
         !await userManager.IsInRoleAsync(user, PortalRoles.User)))
    {
        await signInManager.SignOutAsync();
        return Results.Unauthorized();
    }

    return Results.Ok(await ToPortalUserAsync(user, userManager));
})
.RequireRateLimiting("login");

app.MapPost("/api/auth/logout", async (
    HttpContext context,
    IAntiforgery antiforgery,
    SignInManager<IdentityUser> signInManager) =>
{
    var csrfError = await ValidateAntiforgeryAsync(antiforgery, context);
    if (csrfError is not null)
    {
        return csrfError;
    }

    await signInManager.SignOutAsync();
    return Results.NoContent();
})
.RequireAuthorization(new Microsoft.AspNetCore.Authorization.AuthorizeAttribute
{
    Roles = $"{PortalRoles.Admin},{PortalRoles.User}"
});

app.MapGet("/api/auth/me", async (UserManager<IdentityUser> userManager, HttpContext context) =>
{
    var user = await userManager.GetUserAsync(context.User);
    return user is null ? Results.Unauthorized() : Results.Ok(await ToPortalUserAsync(user, userManager));
})
.RequireAuthorization(new Microsoft.AspNetCore.Authorization.AuthorizeAttribute
{
    Roles = $"{PortalRoles.Admin},{PortalRoles.User}"
});

var adminApi = app.MapGroup("/api/admin")
    .RequireAuthorization(new Microsoft.AspNetCore.Authorization.AuthorizeAttribute { Roles = PortalRoles.Admin });

adminApi.MapGet("/roles", () => Results.Ok(PortalRoles.Assignable));

adminApi.MapGet("/users", async (UserManager<IdentityUser> userManager) =>
{
    var users = await userManager.Users
        .OrderBy(user => user.UserName)
        .ToListAsync();
    var summaries = new List<PortalUserSummary>(users.Count);

    foreach (var user in users)
    {
        summaries.Add(await ToPortalUserAsync(user, userManager));
    }

    return Results.Ok(summaries);
});

adminApi.MapPost("/users", async (
    CreateUserRequest request,
    HttpContext context,
    IAntiforgery antiforgery,
    UserManager<IdentityUser> userManager) =>
{
    var csrfError = await ValidateAntiforgeryAsync(antiforgery, context);
    if (csrfError is not null)
    {
        return csrfError;
    }

    var username = request.Username?.Trim();
    var role = request.Role?.Trim();
    if (string.IsNullOrWhiteSpace(username) || string.IsNullOrEmpty(request.Password))
    {
        return Results.BadRequest(new { message = "Username and password are required." });
    }

    if (role is null || !PortalRoles.Assignable.Contains(role, StringComparer.Ordinal))
    {
        return Results.BadRequest(new { message = "Choose a supported role." });
    }

    var user = new IdentityUser { UserName = username };
    var createResult = await userManager.CreateAsync(user, request.Password);
    if (!createResult.Succeeded)
    {
        var errors = createResult.Errors
            .GroupBy(error => error.Code)
            .ToDictionary(group => group.Key, group => group.Select(error => error.Description).ToArray());
        return Results.ValidationProblem(errors);
    }

    var roleResult = await userManager.AddToRoleAsync(user, role);
    if (!roleResult.Succeeded)
    {
        await userManager.DeleteAsync(user);
        return Results.Problem("The account could not be assigned its role.", statusCode: StatusCodes.Status500InternalServerError);
    }

    return Results.Created($"/api/admin/users/{Uri.EscapeDataString(user.Id)}", await ToPortalUserAsync(user, userManager));
});

app.Run();

static async Task InitializeDatabaseAsync(IServiceProvider services, IConfiguration configuration, ILogger logger)
{
    await using var scope = services.CreateAsyncScope();
    var database = scope.ServiceProvider.GetRequiredService<PortalDbContext>();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();

    await database.Database.EnsureCreatedAsync();
    foreach (var role in PortalRoles.Assignable)
    {
        if (!await roleManager.RoleExistsAsync(role))
        {
            var result = await roleManager.CreateAsync(new IdentityRole(role));
            if (!result.Succeeded)
            {
                throw new InvalidOperationException($"Could not create the {role} role: {string.Join("; ", result.Errors.Select(error => error.Description))}");
            }
        }
    }

    var adminUsername = configuration["BootstrapAdmin:Username"]?.Trim();
    var adminPassword = configuration["BootstrapAdmin:Password"];
    if (string.IsNullOrWhiteSpace(adminUsername) || string.IsNullOrEmpty(adminPassword))
    {
        logger.LogWarning("No bootstrap admin is configured. Set BootstrapAdmin:Username and BootstrapAdmin:Password using user-secrets or environment variables.");
        return;
    }

    var admin = await userManager.FindByNameAsync(adminUsername);
    if (admin is null)
    {
        admin = new IdentityUser { UserName = adminUsername };
        var createResult = await userManager.CreateAsync(admin, adminPassword);
        if (!createResult.Succeeded)
        {
            throw new InvalidOperationException($"Could not create the bootstrap admin: {string.Join("; ", createResult.Errors.Select(error => error.Description))}");
        }
    }

    if (!await userManager.IsInRoleAsync(admin, PortalRoles.Admin))
    {
        var roleResult = await userManager.AddToRoleAsync(admin, PortalRoles.Admin);
        if (!roleResult.Succeeded)
        {
            throw new InvalidOperationException($"Could not grant the bootstrap admin role: {string.Join("; ", roleResult.Errors.Select(error => error.Description))}");
        }
    }
}

static async Task<IResult?> ValidateAntiforgeryAsync(IAntiforgery antiforgery, HttpContext context)
{
    if (await antiforgery.IsRequestValidAsync(context))
    {
        return null;
    }

    return Results.BadRequest(new { message = "The security token is missing or expired. Refresh the page and try again." });
}

static async Task<PortalUserSummary> ToPortalUserAsync(IdentityUser user, UserManager<IdentityUser> userManager)
{
    var roles = await userManager.GetRolesAsync(user);
    return new PortalUserSummary(user.Id, user.UserName ?? string.Empty, roles);
}
