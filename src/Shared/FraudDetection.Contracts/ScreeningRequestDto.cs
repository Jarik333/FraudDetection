namespace FraudDetection.Contracts;

public sealed record ScreeningRequestDto(
    string IdempotencyKey,
    string PaymentId,
    decimal Amount,
    string Currency,
    PartyDto Payer,
    PartyDto Payee,
    string Channel,
    DateTimeOffset OccurredAt);
