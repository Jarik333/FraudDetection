# Architecture

## Services

- **Screening.Api** — HTTP ingress, idempotency (Redis), publishes `PaymentScreeningRequested`
- **Screening.Orchestrator** — heuristic checks, publishes `EvaluateDecisionCommand`
- **Decision.Service** — policy engine, updates `screening.screenings`, publishes `PaymentScreeningCompleted`
- **Audit.Projection** — builds `admin.screening_summaries` and `hourly_metrics`
- **Admin.Bff** — REST + SignalR for Angular admin-ui
- **Rules.Engine / Lists.Service / Scoring.Service** — stubs (phase 2+)

## Events (RabbitMQ via MassTransit)

1. `PaymentScreeningRequested`
2. `EvaluateDecisionCommand`
3. `PaymentScreeningCompleted`

## Databases (PostgreSQL, single instance in dev)

| Schema | Tables |
|--------|--------|
| `screening` | `screenings` |
| `admin` | `screening_summaries`, `hourly_metrics` |
