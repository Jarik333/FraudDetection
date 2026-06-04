using FraudDetection.Admin.Bff.Services;
using FraudDetection.Contracts;

namespace FraudDetection.Admin.Bff.Endpoints;

public static class TestPaymentEndpoints
{
    public static IEndpointRouteBuilder MapTestPaymentEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/test-payments").WithTags("TestPayments");

        group.MapGet("/presets", (TestPaymentService service) => service.GetPresets());

        group.MapPost("/", async (ScreeningRequestDto request, TestPaymentService service, CancellationToken ct) =>
        {
            var result = await service.SubmitAsync(request, ct);
            if (!result.Success)
                return Results.Json(result, statusCode: result.StatusCode >= 400 ? result.StatusCode : 502);

            return Results.Ok(result);
        });

        group.MapPost("/from-preset/{presetId}", async (string presetId, TestPaymentService service, CancellationToken ct) =>
        {
            var preset = service.GetPresets().FirstOrDefault(p => p.Id == presetId);
            if (preset is null)
                return Results.NotFound(new { error = $"Preset '{presetId}' not found" });

            var suffix = Guid.NewGuid().ToString("N")[..8];
            var request = preset.Request with
            {
                IdempotencyKey = $"test-{presetId}-{suffix}",
                PaymentId = $"pay-{presetId}-{suffix}",
                OccurredAt = DateTimeOffset.UtcNow
            };

            var result = await service.SubmitAsync(request, ct);
            if (!result.Success)
                return Results.Json(result, statusCode: result.StatusCode >= 400 ? result.StatusCode : 502);

            return Results.Ok(new { presetId, presetName = preset.Name, result });
        });

        return app;
    }
}
