using FraudDetection.Domain;

namespace FraudDetection.Contracts;

public sealed record DecisionResultDto(
    Guid ScreeningId,
    DecisionOutcome Outcome,
    int RiskScore,
    IReadOnlyList<string> ReasonCodes,
    DateTimeOffset DecidedAt);
