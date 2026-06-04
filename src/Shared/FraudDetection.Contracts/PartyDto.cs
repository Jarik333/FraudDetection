namespace FraudDetection.Contracts;

public sealed record PartyDto(
    string CustomerId,
    string? AccountId,
    string Country);
