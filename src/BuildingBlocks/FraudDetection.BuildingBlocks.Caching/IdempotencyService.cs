using StackExchange.Redis;

namespace FraudDetection.BuildingBlocks.Caching;

public interface IIdempotencyService
{
    Task<bool> TryAcquireAsync(string key, TimeSpan ttl, CancellationToken cancellationToken = default);
    Task<string?> GetCachedResponseAsync(string key, CancellationToken cancellationToken = default);
    Task SetCachedResponseAsync(string key, string responseJson, TimeSpan ttl, CancellationToken cancellationToken = default);
}

public sealed class RedisIdempotencyService(IConnectionMultiplexer redis) : IIdempotencyService
{
    private readonly IDatabase _db = redis.GetDatabase();

    public async Task<bool> TryAcquireAsync(string key, TimeSpan ttl, CancellationToken cancellationToken = default)
    {
        var lockKey = $"idempotency:lock:{key}";
        return await _db.StringSetAsync(lockKey, "1", ttl, When.NotExists);
    }

    public async Task<string?> GetCachedResponseAsync(string key, CancellationToken cancellationToken = default)
    {
        var value = await _db.StringGetAsync($"idempotency:response:{key}");
        return value.HasValue ? value.ToString() : null;
    }

    public Task SetCachedResponseAsync(string key, string responseJson, TimeSpan ttl, CancellationToken cancellationToken = default)
        => _db.StringSetAsync($"idempotency:response:{key}", responseJson, ttl);
}
