using FraudDetection.Events;
using MassTransit;

namespace FraudDetection.Screening.Orchestrator;

public sealed class PaymentScreeningRequestedConsumer(
    IPublishEndpoint publish,
    ILogger<PaymentScreeningRequestedConsumer> logger) : IConsumer<PaymentScreeningRequested>
{
    public async Task Consume(ConsumeContext<PaymentScreeningRequested> context)
    {
        var msg = context.Message;
        var started = DateTimeOffset.UtcNow;
        logger.LogInformation("Orchestrating screening {ScreeningId} for payment {PaymentId}", msg.ScreeningId, msg.PaymentId);

        var reasons = new List<string>();
        var score = 100;

        if (msg.Amount >= 10_000)
        {
            reasons.Add("HIGH_AMOUNT");
            score += 200;
        }

        if (msg.PayerCountry != msg.PayeeCountry)
        {
            reasons.Add("CROSS_BORDER");
            score += 150;
        }

        var highRiskCountries = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "RU", "IR", "KP", "SY" };
        if (highRiskCountries.Contains(msg.PayeeCountry))
        {
            reasons.Add("HIGH_RISK_COUNTRY");
            score += 400;
        }

        await publish.Publish(new EvaluateDecisionCommand(
            msg.ScreeningId,
            msg.PaymentId,
            msg.Amount,
            msg.Currency,
            msg.PayerCountry,
            msg.PayeeCountry,
            score,
            reasons), context.CancellationToken);

        logger.LogInformation("Orchestration completed for {ScreeningId} in {Ms}ms",
            msg.ScreeningId, (DateTimeOffset.UtcNow - started).TotalMilliseconds);
    }
}
