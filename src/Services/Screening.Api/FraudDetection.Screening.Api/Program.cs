using System.Text.Json;
using FraudDetection.BuildingBlocks.Caching;
using FraudDetection.BuildingBlocks.Messaging;
using FraudDetection.BuildingBlocks.Observability;
using FraudDetection.BuildingBlocks.Persistence;
using FraudDetection.Contracts;
using FraudDetection.Domain;
using FraudDetection.Events;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using Serilog;

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog((ctx, cfg) => cfg.ReadFrom.Configuration(ctx.Configuration));

var pg = builder.Configuration.GetConnectionString("PostgreSQL")
    ?? "Host=localhost;Port=5432;Database=fraud;Username=fraud;Password=fraud";

builder.Services.AddFraudDetectionObservability("screening-api");
builder.Services.AddFraudDetectionRedis();
builder.Services.AddScreeningDbContext(pg);
builder.Services.AddFraudDetectionMessaging(_ => { }, "screening-api");

builder.Services.AddOpenApi();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ScreeningDbContext>();
    await db.Database.EnsureCreatedAsync();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(options => options.WithTitle("Screening API"));
}

app.MapGet("/health", () => Results.Ok(new { status = "healthy", service = "screening-api" }));

app.MapPost("/api/screenings", async (
    ScreeningRequestDto request,
    ScreeningDbContext db,
    IIdempotencyService idempotency,
    IPublishEndpoint publish,
    CancellationToken ct) =>
{
    var cached = await idempotency.GetCachedResponseAsync(request.IdempotencyKey, ct);
    if (cached is not null)
        return Results.Content(cached, "application/json");

    if (!await idempotency.TryAcquireAsync(request.IdempotencyKey, TimeSpan.FromHours(24), ct))
    {
        cached = await idempotency.GetCachedResponseAsync(request.IdempotencyKey, ct);
        if (cached is not null)
            return Results.Content(cached, "application/json");
        return Results.Conflict(new { error = "Duplicate request in progress" });
    }

    var screeningId = Guid.NewGuid();
    var record = new ScreeningRecord
    {
        Id = screeningId,
        IdempotencyKey = request.IdempotencyKey,
        PaymentId = request.PaymentId,
        Amount = request.Amount,
        Currency = request.Currency,
        Status = ScreeningStatus.Pending,
        CreatedAt = DateTimeOffset.UtcNow
    };
    db.Screenings.Add(record);
    await db.SaveChangesAsync(ct);

    await publish.Publish(new PaymentScreeningRequested(
        screeningId,
        request.IdempotencyKey,
        request.PaymentId,
        request.Amount,
        request.Currency,
        request.Payer.CustomerId,
        request.Payer.Country,
        request.Payee.CustomerId,
        request.Payee.Country,
        request.Channel,
        request.OccurredAt,
        DateTimeOffset.UtcNow), ct);

    var timeout = TimeSpan.FromSeconds(app.Configuration.GetValue("Screening:SyncTimeoutSeconds", 5));
    var deadline = DateTimeOffset.UtcNow.Add(timeout);
    ScreeningRecord? completed = null;

    while (DateTimeOffset.UtcNow < deadline)
    {
        db.ChangeTracker.Clear();
        completed = await db.Screenings.AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == screeningId, ct);
        if (completed?.Status == ScreeningStatus.Completed)
            break;
        await Task.Delay(100, ct);
    }

    var response = new ScreeningResponseDto(
        screeningId,
        completed?.Status ?? ScreeningStatus.Processing,
        completed?.Outcome,
        completed?.RiskScore,
        completed?.ReasonCodes ?? []);

    var json = JsonSerializer.Serialize(response);
    await idempotency.SetCachedResponseAsync(request.IdempotencyKey, json, TimeSpan.FromHours(24), ct);

    return completed?.Status == ScreeningStatus.Completed
        ? Results.Ok(response)
        : Results.Accepted($"/api/screenings/{screeningId}", response);
});

app.MapGet("/api/screenings/{id:guid}", async (Guid id, ScreeningDbContext db, CancellationToken ct) =>
{
    var record = await db.Screenings.AsNoTracking().FirstOrDefaultAsync(s => s.Id == id, ct);
    if (record is null)
        return Results.NotFound();
    return Results.Ok(new ScreeningResponseDto(
        record.Id,
        record.Status,
        record.Outcome,
        record.RiskScore,
        record.ReasonCodes));
});

app.Run();
