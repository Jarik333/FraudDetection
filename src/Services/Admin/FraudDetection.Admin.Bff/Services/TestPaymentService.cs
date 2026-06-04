using System.Net.Http.Json;
using System.Text.Json;
using FraudDetection.Contracts;
using FraudDetection.Domain;

namespace FraudDetection.Admin.Bff.Services;

public sealed class TestPaymentService(IHttpClientFactory httpClientFactory)
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public IReadOnlyList<TestPaymentPreset> GetPresets() =>
    [
        new("approve", "Одобрение (низкий риск)", "Внутренний перевод USD, небольшая сумма",
            BuildRequest(250m, "US", "US", "wire")),
        new("review", "На проверке (средний риск)", "Трансграничный перевод и повышенная сумма",
            BuildRequest(5000m, "US", "DE", "wire")),
        new("block_sanctions", "Блокировка (рисковая страна)", "Получатель в юрисдикции повышенного риска",
            BuildRequest(1000m, "US", "RU", "wire")),
        new("high_amount", "На проверке (крупная сумма)", "Сумма выше порога $10 000",
            BuildRequest(15000m, "US", "US", "ach")),
        new("card_cross_border", "На проверке (карта, трансгран)", "Карточный платёж между странами",
            BuildRequest(800m, "GB", "FR", "card"))
    ];

    public async Task<TestPaymentResult> SubmitAsync(ScreeningRequestDto request, CancellationToken ct)
    {
        var client = httpClientFactory.CreateClient("screening-api");
        var response = await client.PostAsJsonAsync("/api/screenings", request, ct);
        var body = await response.Content.ReadAsStringAsync(ct);

        if (!response.IsSuccessStatusCode)
        {
            return new TestPaymentResult(
                false,
                (int)response.StatusCode,
                $"Screening API returned {(int)response.StatusCode}",
                null,
                body);
        }

        var screening = JsonSerializer.Deserialize<ScreeningResponseDto>(body, JsonOptions);
        return new TestPaymentResult(true, (int)response.StatusCode, null, screening, body);
    }

    private static ScreeningRequestDto BuildRequest(decimal amount, string payerCountry, string payeeCountry, string channel)
    {
        var suffix = Guid.NewGuid().ToString("N")[..8];
        return new ScreeningRequestDto(
            $"test-{suffix}",
            $"pay-test-{suffix}",
            amount,
            "USD",
            new PartyDto($"payer-{suffix}", $"acc-p-{suffix}", payerCountry),
            new PartyDto($"payee-{suffix}", $"acc-r-{suffix}", payeeCountry),
            channel,
            DateTimeOffset.UtcNow);
    }
}

public sealed record TestPaymentPreset(string Id, string Name, string Description, ScreeningRequestDto Request);

public sealed record TestPaymentResult(
    bool Success,
    int StatusCode,
    string? Error,
    ScreeningResponseDto? Screening,
    string RawBody);
