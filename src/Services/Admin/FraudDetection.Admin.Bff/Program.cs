using FraudDetection.Admin.Bff.Endpoints;
using FraudDetection.Admin.Bff.Hubs;
using FraudDetection.Admin.Bff.Services;
using FraudDetection.BuildingBlocks.Messaging;
using FraudDetection.BuildingBlocks.Observability;
using FraudDetection.BuildingBlocks.Persistence;
using FraudDetection.Domain;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((ctx, cfg) => cfg.ReadFrom.Configuration(ctx.Configuration));

var pg = builder.Configuration.GetConnectionString("PostgreSQL")
    ?? "Host=localhost;Port=5432;Database=fraud;Username=fraud;Password=fraud";
var adminUi = builder.Configuration["Cors:AdminUiOrigin"] ?? "http://localhost:4200";

builder.Services.AddFraudDetectionObservability("admin-bff");
builder.Services.AddAdminDbContext(pg);
builder.Services.AddFraudDetectionMessaging(x =>
{
    x.AddConsumer<ScreeningCompletedNotifier>();
}, "admin-bff");

builder.Services.AddSignalR();
builder.Services.AddOpenApi();
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins(adminUi).AllowAnyHeader().AllowAnyMethod().AllowCredentials()));

var screeningBase = builder.Configuration["Services:ScreeningApiBaseUrl"] ?? "http://localhost:5101";
builder.Services.AddHttpClient("screening-api", c =>
{
    c.BaseAddress = new Uri(screeningBase.TrimEnd('/') + "/");
    c.Timeout = TimeSpan.FromSeconds(builder.Configuration.GetValue("Screening:TimeoutSeconds", 30));
});
builder.Services.AddSingleton<TestPaymentService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AdminDbContext>();
    await db.Database.EnsureCreatedAsync();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options => options.WithTitle("Admin BFF API"));
}

app.UseCors();

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "admin-bff" }));

app.MapGet("/api/dashboard", async (AdminDbContext db, CancellationToken ct) =>
{
    var since = DateTimeOffset.UtcNow.AddHours(-24);
    var summaries = await db.ScreeningSummaries.Where(s => s.CompletedAt >= since).ToListAsync(ct);
    var metrics = await db.HourlyMetrics
        .Where(m => m.Hour >= since)
        .OrderBy(m => m.Hour)
        .ToListAsync(ct);

    return Results.Ok(new
    {
        last24h = new
        {
            total = summaries.Count,
            approve = summaries.Count(s => s.Outcome == DecisionOutcome.Approve),
            review = summaries.Count(s => s.Outcome == DecisionOutcome.Review),
            block = summaries.Count(s => s.Outcome == DecisionOutcome.Block),
            avgLatencyMs = summaries.Count > 0 ? summaries.Average(s => s.LatencyMs) : 0
        },
        hourly = metrics.Select(m => new
        {
            m.Hour,
            m.TotalCount,
            m.ApproveCount,
            m.ReviewCount,
            m.BlockCount,
            m.AvgLatencyMs
        })
    });
});

app.MapGet("/api/screenings", async (
    AdminDbContext db,
    string? paymentId,
    string? outcome,
    int page,
    int pageSize,
    CancellationToken ct) =>
{
    page = Math.Max(1, page);
    pageSize = Math.Clamp(pageSize == 0 ? 20 : pageSize, 1, 100);
    var q = db.ScreeningSummaries.AsQueryable();
    if (!string.IsNullOrWhiteSpace(paymentId))
        q = q.Where(s => s.PaymentId.Contains(paymentId));
    if (!string.IsNullOrWhiteSpace(outcome) && Enum.TryParse<DecisionOutcome>(outcome, true, out var o))
        q = q.Where(s => s.Outcome == o);
    var total = await q.CountAsync(ct);
    var items = await q.OrderByDescending(s => s.CompletedAt)
        .Skip((page - 1) * pageSize)
        .Take(pageSize)
        .Select(s => new
        {
            s.ScreeningId,
            s.PaymentId,
            s.Amount,
            s.Currency,
            Outcome = s.Outcome.ToString(),
            s.RiskScore,
            s.ReasonCodes,
            s.LatencyMs,
            s.CompletedAt
        })
        .ToListAsync(ct);
    return Results.Ok(new { total, page, pageSize, items });
});

app.MapGet("/api/services/health", async (IConfiguration config, CancellationToken ct) =>
{
    var services = new (string Name, string Url)[]
    {
        ("screening-api", config["Services:ScreeningApi"] ?? "http://localhost:5101/health"),
        ("screening-orchestrator", config["Services:Orchestrator"] ?? "http://localhost:5103/health"),
        ("decision-service", config["Services:Decision"] ?? "http://localhost:5102/health"),
        ("audit-projection", config["Services:AuditProjection"] ?? "http://localhost:5104/health"),
        ("admin-bff", config["Services:AdminBff"] ?? "http://localhost:5100/health"),
    };
    var results = new List<object>();
    using var http = new HttpClient { Timeout = TimeSpan.FromSeconds(2) };
    foreach (var (name, url) in services)
    {
        try
        {
            var resp = await http.GetAsync(url, ct);
            results.Add(new { name, url, healthy = resp.IsSuccessStatusCode });
        }
        catch
        {
            results.Add(new { name, url, healthy = false });
        }
    }
    return Results.Ok(results);
});

app.MapHub<ScreeningHub>("/hubs/screening");
app.MapTestPaymentEndpoints();

app.Run();
