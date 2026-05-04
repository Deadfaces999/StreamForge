using System.Net.Http.Headers;
using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using StreamForge.Data;
using Xunit;

namespace StreamForge.Tests;

public sealed class ExportAuditLogTests : IClassFixture<TestAppFactory>
{
    private readonly TestAppFactory _factory;

    public ExportAuditLogTests(TestAppFactory factory)
    {
        _factory = factory;
    }

    [Fact]
    public async Task ExportDefaultsToJson()
    {
        await _factory.ResetAndSeedAsync();
        var client = _factory.CreateClient();

        using var content = new FormUrlEncodedContent([
            new KeyValuePair<string, string>("action", string.Empty)
        ]);
        var response = await client.PostAsync("/Account/Manage/ExportAuditLog", content);

        response.EnsureSuccessStatusCode();
        Assert.Equal("application/json", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal("AuditLog.json", response.Content.Headers.ContentDisposition?.FileName);

        var body = await response.Content.ReadAsStringAsync();
        var logs = JsonSerializer.Deserialize<List<AuditLog>>(body, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        Assert.NotNull(logs);
        Assert.Equal(2, logs.Count);
    }

    [Fact]
    public async Task ExportAppliesFilters()
    {
        await _factory.ResetAndSeedAsync();
        var client = _factory.CreateClient();

        using var content = new FormUrlEncodedContent([
            new KeyValuePair<string, string>("action", "LOGIN")
        ]);

        var response = await client.PostAsync("/Account/Manage/ExportAuditLog", content);

        response.EnsureSuccessStatusCode();

        var body = await response.Content.ReadAsStringAsync();
        var logs = JsonSerializer.Deserialize<List<AuditLog>>(body, new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true
        });

        Assert.NotNull(logs);
        Assert.Single(logs);
        Assert.Equal("LOGIN", logs[0].Action);
    }

    [Fact]
    public async Task ExportReturnsCsvWhenRequested()
    {
        await _factory.ResetAndSeedAsync();
        var client = _factory.CreateClient();

        using var content = new FormUrlEncodedContent([
            new KeyValuePair<string, string>("format", "csv")
        ]);

        var response = await client.PostAsync("/Account/Manage/ExportAuditLog", content);

        response.EnsureSuccessStatusCode();
        Assert.Equal("text/csv", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal("AuditLog.csv", response.Content.Headers.ContentDisposition?.FileName);

        var body = await response.Content.ReadAsStringAsync();
        Assert.Contains("Id,UserId,Action,EntityType,EntityId,Timestamp,IpAddress,Details", body);
        Assert.Contains("LOGIN", body);
        Assert.Contains("PROFILE_UPDATED", body);
    }
}

public sealed class TestAppFactory : WebApplicationFactory<Program>
{
    private const string TestUserId = "test-user-1";
    private const string TestConnectionString = "Server=(localdb)\\mssqllocaldb;Database=StreamForgeExportAuditTests;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True";

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureAppConfiguration((_, config) =>
        {
            config.AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["ConnectionStrings:DefaultConnection"] = TestConnectionString
            });
        });

        builder.ConfigureServices(services =>
        {
            services.AddAuthentication(options =>
                {
                    options.DefaultAuthenticateScheme = TestAuthHandler.SchemeName;
                    options.DefaultChallengeScheme = TestAuthHandler.SchemeName;
                })
                .AddScheme<AuthenticationSchemeOptions, TestAuthHandler>(TestAuthHandler.SchemeName, _ => { });

            services.RemoveAll<IAntiforgery>();
            services.AddSingleton<IAntiforgery, NoOpAntiforgery>();
        });
    }

    public async Task ResetAndSeedAsync()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();

        await db.Database.EnsureDeletedAsync();
        await db.Database.EnsureCreatedAsync();

        db.AuditLogs.RemoveRange(db.AuditLogs);
        db.Users.RemoveRange(db.Users);
        await db.SaveChangesAsync();

        db.Users.Add(new ApplicationUser
        {
            Id = TestUserId,
            UserName = "tester@example.com",
            NormalizedUserName = "TESTER@EXAMPLE.COM",
            Email = "tester@example.com",
            NormalizedEmail = "TESTER@EXAMPLE.COM",
            EmailConfirmed = true
        });

        db.AuditLogs.AddRange(
            new AuditLog
            {
                UserId = TestUserId,
                Action = "LOGIN",
                EntityType = "Auth",
                EntityId = "1",
                Timestamp = new DateTimeOffset(2026, 1, 1, 0, 0, 0, TimeSpan.Zero),
                IpAddress = "127.0.0.1",
                Details = "{\"ok\":true}"
            },
            new AuditLog
            {
                UserId = TestUserId,
                Action = "PROFILE_UPDATED",
                EntityType = "Profile",
                EntityId = "1",
                Timestamp = new DateTimeOffset(2026, 1, 2, 0, 0, 0, TimeSpan.Zero),
                IpAddress = "127.0.0.1",
                Details = "{\"field\":\"name\"}"
            });

        await db.SaveChangesAsync();
    }

    public static ClaimsPrincipal CreatePrincipal()
    {
        var identity = new ClaimsIdentity(
        [
            new Claim(ClaimTypes.NameIdentifier, TestUserId),
            new Claim(ClaimTypes.Name, "tester@example.com")
        ],
        TestAuthHandler.SchemeName);

        return new ClaimsPrincipal(identity);
    }
}

public sealed class TestAuthHandler : AuthenticationHandler<AuthenticationSchemeOptions>
{
    public const string SchemeName = "Test";

    public TestAuthHandler(
        IOptionsMonitor<AuthenticationSchemeOptions> options,
        ILoggerFactory logger,
        UrlEncoder encoder,
        ISystemClock clock)
        : base(options, logger, encoder, clock)
    {
    }

    protected override Task<AuthenticateResult> HandleAuthenticateAsync()
    {
        var ticket = new AuthenticationTicket(TestAppFactory.CreatePrincipal(), SchemeName);
        return Task.FromResult(AuthenticateResult.Success(ticket));
    }
}

public sealed class NoOpAntiforgery : IAntiforgery
{
    private static readonly AntiforgeryTokenSet Tokens =
        new("test-request", "test-cookie", "__RequestVerificationToken", "X-CSRF-TOKEN");

    public AntiforgeryTokenSet GetAndStoreTokens(HttpContext httpContext)
    {
        return Tokens;
    }

    public AntiforgeryTokenSet GetTokens(HttpContext httpContext)
    {
        return Tokens;
    }

    public Task<bool> IsRequestValidAsync(HttpContext httpContext)
    {
        return Task.FromResult(true);
    }

    public Task ValidateRequestAsync(HttpContext httpContext)
    {
        return Task.CompletedTask;
    }

    public void SetCookieTokenAndHeader(HttpContext httpContext)
    {
    }
}
