using FraudDetection.Domain;

namespace FraudDetection.Contracts;

public sealed record ScreeningResponseDto(
    Guid ScreeningId,
    ScreeningStatus Status,
    DecisionOutcome? Outcome,
    int? RiskScore,
    IReadOnlyList<string> ReasonCodes);
