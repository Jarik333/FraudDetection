namespace FraudDetection.Events;

public sealed record EvaluateDecisionCommand(
    Guid ScreeningId,
    string PaymentId,
    decimal Amount,
    string Currency,
    string PayerCountry,
    string PayeeCountry,
    int HeuristicScore,
    IReadOnlyList<string> ReasonCodes);
