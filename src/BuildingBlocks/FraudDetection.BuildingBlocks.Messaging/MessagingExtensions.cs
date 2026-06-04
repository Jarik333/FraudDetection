using MassTransit;
using Microsoft.Extensions.DependencyInjection;

namespace FraudDetection.BuildingBlocks.Messaging;

public static class MessagingExtensions
{
    public static IServiceCollection AddFraudDetectionMessaging(
        this IServiceCollection services,
        Action<IBusRegistrationConfigurator> configureConsumers,
        string serviceName)
    {
        services.AddMassTransit(x =>
        {
            configureConsumers(x);
            x.UsingRabbitMq((context, cfg) =>
            {
                var host = Environment.GetEnvironmentVariable("RABBITMQ_HOST") ?? "localhost";
                var user = Environment.GetEnvironmentVariable("RABBITMQ_USER") ?? "fraud";
                var pass = Environment.GetEnvironmentVariable("RABBITMQ_PASS") ?? "fraud";
                cfg.Host(host, "/", h =>
                {
                    h.Username(user);
                    h.Password(pass);
                });
                cfg.ConfigureEndpoints(context);
            });
        });
        return services;
    }
}
