using FraudDetection.BuildingBlocks.Messaging;
using FraudDetection.BuildingBlocks.Observability;
using FraudDetection.Screening.Orchestrator;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((_, cfg) => cfg.ReadFrom.Configuration(builder.Configuration));

builder.Services.AddFraudDetectionObservability("screening-orchestrator");
builder.Services.AddFraudDetectionMessaging(x =>
{
    x.AddConsumer<PaymentScreeningRequestedConsumer>();
}, "screening-orchestrator");

var app = builder.Build();

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "screening-orchestrator" }));

await app.RunAsync();
