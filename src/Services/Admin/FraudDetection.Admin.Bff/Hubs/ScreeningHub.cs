using FraudDetection.Events;
using MassTransit;
using Microsoft.AspNetCore.SignalR;

namespace FraudDetection.Admin.Bff.Hubs;

public sealed class ScreeningHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, "dashboard");
        await base.OnConnectedAsync();
    }
}

public sealed class ScreeningCompletedNotifier(IHubContext<ScreeningHub> hub) : IConsumer<PaymentScreeningCompleted>
{
    public Task Consume(ConsumeContext<PaymentScreeningCompleted> context)
    {
        var msg = context.Message;
        return hub.Clients.Group("dashboard").SendAsync("ScreeningCompleted", new
        {
            msg.ScreeningId,
            msg.PaymentId,
            Outcome = msg.Outcome.ToString(),
            msg.RiskScore,
            msg.ReasonCodes,
            msg.LatencyMs,
            msg.CompletedAt
        });
    }
}
