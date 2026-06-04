using FraudDetection.BuildingBlocks.Messaging;
using FraudDetection.BuildingBlocks.Observability;
using FraudDetection.BuildingBlocks.Persistence;
using FraudDetection.Decision.Service;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((_, cfg) => cfg.ReadFrom.Configuration(builder.Configuration));

var pg = builder.Configuration.GetConnectionString("PostgreSQL")
    ?? "Host=localhost;Port=5432;Database=fraud;Username=fraud;Password=fraud";

builder.Services.AddFraudDetectionObservability("decision-service");
builder.Services.AddScreeningDbContext(pg);
builder.Services.AddFraudDetectionMessaging(x =>
{
    x.AddConsumer<EvaluateDecisionConsumer>();
}, "decision-service");

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ScreeningDbContext>();
    await db.Database.EnsureCreatedAsync();
}

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "decision-service" }));

await app.RunAsync();
