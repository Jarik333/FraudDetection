using FraudDetection.Domain;

namespace FraudDetection.Events;

public sealed record PaymentScreeningCompleted(
    Guid ScreeningId,
    string PaymentId,
    decimal Amount,
    string Currency,
    DecisionOutcome Outcome,
    int RiskScore,
    IReadOnlyList<string> ReasonCodes,
    long LatencyMs,
    DateTimeOffset CompletedAt);
