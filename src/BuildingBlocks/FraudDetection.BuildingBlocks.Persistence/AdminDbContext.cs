using FraudDetection.Domain;
using Microsoft.EntityFrameworkCore;

namespace FraudDetection.BuildingBlocks.Persistence;

public sealed class ScreeningSummary
{
    public Guid ScreeningId { get; set; }
    public string PaymentId { get; set; } = "";
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "";
    public DecisionOutcome Outcome { get; set; }
    public int RiskScore { get; set; }
    public string[] ReasonCodes { get; set; } = [];
    public long LatencyMs { get; set; }
    public DateTimeOffset CompletedAt { get; set; }
}

public sealed class HourlyMetric
{
    public long Id { get; set; }
    public DateTimeOffset Hour { get; set; }
    public int TotalCount { get; set; }
    public int ApproveCount { get; set; }
    public int ReviewCount { get; set; }
    public int BlockCount { get; set; }
    public double AvgLatencyMs { get; set; }
}

public sealed class AdminDbContext(DbContextOptions<AdminDbContext> options) : DbContext(options)
{
    public DbSet<ScreeningSummary> ScreeningSummaries => Set<ScreeningSummary>();
    public DbSet<HourlyMetric> HourlyMetrics => Set<HourlyMetric>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("admin");
        modelBuilder.Entity<ScreeningSummary>(e =>
        {
            e.ToTable("screening_summaries");
            e.HasKey(x => x.ScreeningId);
            e.HasIndex(x => x.PaymentId);
            e.HasIndex(x => x.CompletedAt);
        });
        modelBuilder.Entity<HourlyMetric>(e =>
        {
            e.ToTable("hourly_metrics");
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Hour).IsUnique();
        });
    }
}
