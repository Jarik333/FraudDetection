using FraudDetection.Domain;
using Microsoft.EntityFrameworkCore;

namespace FraudDetection.BuildingBlocks.Persistence;

public sealed class ScreeningRecord
{
    public Guid Id { get; set; }
    public string IdempotencyKey { get; set; } = "";
    public string PaymentId { get; set; } = "";
    public decimal Amount { get; set; }
    public string Currency { get; set; } = "";
    public ScreeningStatus Status { get; set; }
    public DecisionOutcome? Outcome { get; set; }
    public int? RiskScore { get; set; }
    public string[] ReasonCodes { get; set; } = [];
    public DateTimeOffset CreatedAt { get; set; }
    public DateTimeOffset? CompletedAt { get; set; }
}

public sealed class ScreeningDbContext(DbContextOptions<ScreeningDbContext> options) : DbContext(options)
{
    public DbSet<ScreeningRecord> Screenings => Set<ScreeningRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("screening");
        modelBuilder.Entity<ScreeningRecord>(e =>
        {
            e.ToTable("screenings");
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.IdempotencyKey).IsUnique();
            e.HasIndex(x => x.PaymentId);
            e.Property(x => x.ReasonCodes);
        });
    }
}
