using FraudDetection.Audit.Projection;
using FraudDetection.BuildingBlocks.Messaging;
using FraudDetection.BuildingBlocks.Observability;
using FraudDetection.BuildingBlocks.Persistence;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((_, cfg) => cfg.ReadFrom.Configuration(builder.Configuration));

var pg = builder.Configuration.GetConnectionString("PostgreSQL")
    ?? "Host=localhost;Port=5432;Database=fraud;Username=fraud;Password=fraud";

builder.Services.AddFraudDetectionObservability("audit-projection");
builder.Services.AddAdminDbContext(pg);
builder.Services.AddFraudDetectionMessaging(x =>
{
    x.AddConsumer<PaymentScreeningCompletedConsumer>();
}, "audit-projection");

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AdminDbContext>();
    await db.Database.EnsureCreatedAsync();
}

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "audit-projection" }));

await app.RunAsync();
