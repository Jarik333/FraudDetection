namespace FraudDetection.Events;

public sealed record PaymentScreeningRequested(
    Guid ScreeningId,
    string IdempotencyKey,
    string PaymentId,
    decimal Amount,
    string Currency,
    string PayerCustomerId,
    string PayerCountry,
    string PayeeCustomerId,
    string PayeeCountry,
    string Channel,
    DateTimeOffset OccurredAt,
    DateTimeOffset RequestedAt);
