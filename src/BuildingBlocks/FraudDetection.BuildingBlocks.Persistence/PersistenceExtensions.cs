using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace FraudDetection.BuildingBlocks.Persistence;

public static class PersistenceExtensions
{
    public static IServiceCollection AddScreeningDbContext(
        this IServiceCollection services,
        string connectionString)
    {
        services.AddDbContext<ScreeningDbContext>(o =>
            o.UseNpgsql(connectionString, npgsql => npgsql.MigrationsHistoryTable("__ef_migrations", "screening")));
        return services;
    }

    public static IServiceCollection AddAdminDbContext(
        this IServiceCollection services,
        string connectionString)
    {
        services.AddDbContext<AdminDbContext>(o =>
            o.UseNpgsql(connectionString, npgsql => npgsql.MigrationsHistoryTable("__ef_migrations", "admin")));
        return services;
    }
}
