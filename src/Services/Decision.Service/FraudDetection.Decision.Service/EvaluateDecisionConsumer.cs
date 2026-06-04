using FraudDetection.BuildingBlocks.Persistence;
using FraudDetection.Domain;
using FraudDetection.Events;
using MassTransit;
using Microsoft.EntityFrameworkCore;

namespace FraudDetection.Decision.Service;

public sealed class EvaluateDecisionConsumer(
    ScreeningDbContext db,
    IPublishEndpoint publish,
    IConfiguration config,
    ILogger<EvaluateDecisionConsumer> logger) : IConsumer<EvaluateDecisionCommand>
{
    public async Task Consume(ConsumeContext<EvaluateDecisionCommand> context)
    {
        var cmd = context.Message;
        var reviewThreshold = config.GetValue("Decision:ReviewThreshold", 400);
        var blockThreshold = config.GetValue("Decision:BlockThreshold", 700);

        DecisionOutcome outcome;
        if (cmd.ReasonCodes.Contains("HIGH_RISK_COUNTRY") || cmd.HeuristicScore >= blockThreshold)
            outcome = DecisionOutcome.Block;
        else if (cmd.HeuristicScore >= reviewThreshold || cmd.ReasonCodes.Count > 0)
            outcome = DecisionOutcome.Review;
        else
            outcome = DecisionOutcome.Approve;

        var record = await db.Screenings.FirstOrDefaultAsync(s => s.Id == cmd.ScreeningId, context.CancellationToken);
        if (record is null)
        {
            logger.LogWarning("Screening {ScreeningId} not found", cmd.ScreeningId);
            return;
        }

        record.Status = ScreeningStatus.Completed;
        record.Outcome = outcome;
        record.RiskScore = cmd.HeuristicScore;
        record.ReasonCodes = cmd.ReasonCodes.ToArray();
        record.CompletedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(context.CancellationToken);

        var latency = (long)(record.CompletedAt.Value - record.CreatedAt).TotalMilliseconds;
        await publish.Publish(new PaymentScreeningCompleted(
            cmd.ScreeningId,
            cmd.PaymentId,
            cmd.Amount,
            cmd.Currency,
            outcome,
            cmd.HeuristicScore,
            cmd.ReasonCodes,
            latency,
            DateTimeOffset.UtcNow), context.CancellationToken);

        logger.LogInformation("Decision {Outcome} for screening {ScreeningId}", outcome, cmd.ScreeningId);
    }
}
