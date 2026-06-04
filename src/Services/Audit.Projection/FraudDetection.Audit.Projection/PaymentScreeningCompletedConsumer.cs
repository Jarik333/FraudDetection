using FraudDetection.BuildingBlocks.Persistence;
using FraudDetection.Domain;
using FraudDetection.Events;
using MassTransit;
using Microsoft.EntityFrameworkCore;

namespace FraudDetection.Audit.Projection;

public sealed class PaymentScreeningCompletedConsumer(
    AdminDbContext db,
    ILogger<PaymentScreeningCompletedConsumer> logger) : IConsumer<PaymentScreeningCompleted>
{
    public async Task Consume(ConsumeContext<PaymentScreeningCompleted> context)
    {
        var msg = context.Message;
        db.ScreeningSummaries.Add(new ScreeningSummary
        {
            ScreeningId = msg.ScreeningId,
            PaymentId = msg.PaymentId,
            Amount = msg.Amount,
            Currency = msg.Currency,
            Outcome = msg.Outcome,
            RiskScore = msg.RiskScore,
            ReasonCodes = msg.ReasonCodes.ToArray(),
            LatencyMs = msg.LatencyMs,
            CompletedAt = msg.CompletedAt
        });

        var hour = new DateTimeOffset(
            msg.CompletedAt.UtcDateTime.Year,
            msg.CompletedAt.UtcDateTime.Month,
            msg.CompletedAt.UtcDateTime.Day,
            msg.CompletedAt.UtcDateTime.Hour, 0, 0, TimeSpan.Zero);

        var metric = await db.HourlyMetrics.FirstOrDefaultAsync(m => m.Hour == hour, context.CancellationToken);
        if (metric is null)
        {
            metric = new HourlyMetric { Hour = hour, TotalCount = 0 };
            db.HourlyMetrics.Add(metric);
        }

        metric.TotalCount++;
        metric.AvgLatencyMs = ((metric.AvgLatencyMs * (metric.TotalCount - 1)) + msg.LatencyMs) / metric.TotalCount;
        switch (msg.Outcome)
        {
            case DecisionOutcome.Approve: metric.ApproveCount++; break;
            case DecisionOutcome.Review: metric.ReviewCount++; break;
            case DecisionOutcome.Block: metric.BlockCount++; break;
        }

        await db.SaveChangesAsync(context.CancellationToken);
        logger.LogInformation("Projected screening {ScreeningId} to admin read model", msg.ScreeningId);
    }
}
