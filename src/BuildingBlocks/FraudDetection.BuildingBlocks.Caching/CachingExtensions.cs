using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StackExchange.Redis;

namespace FraudDetection.BuildingBlocks.Caching;

public static class CachingExtensions
{
    public static IServiceCollection AddFraudDetectionRedis(this IServiceCollection services, string configurationKey = "Redis")
    {
        services.AddSingleton<IConnectionMultiplexer>(sp =>
        {
            var config = sp.GetRequiredService<IConfiguration>();
            var connection = config.GetConnectionString(configurationKey)
                ?? config.GetSection("ConnectionStrings")[configurationKey]
                ?? "localhost:6379";
            return ConnectionMultiplexer.Connect(connection);
        });
        services.AddSingleton<IIdempotencyService, RedisIdempotencyService>();
        return services;
    }
}
