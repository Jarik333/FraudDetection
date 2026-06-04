# Fraud Detection & AML Platform

Screening layer для платежей: .NET 10 микросервисы, PostgreSQL, Redis, RabbitMQ, Angular admin.

## Архитектура (MVP)

```
Payment Gateway → Screening.Api → RabbitMQ → Orchestrator → Decision.Service
                                                      ↘ Audit.Projection → Admin read-model
Admin UI (Angular) → Admin.Bff (REST + SignalR)
```

## Требования

- .NET 10 SDK
- Node.js 22+
- Docker Desktop (PostgreSQL, Redis, RabbitMQ)

## Быстрый старт

### 1. Инфраструктура

```bash
cd deploy
docker compose -f docker-compose.infra.yml up -d
```

### 2. Backend (отдельные терминалы или `dotnet run`)

```bash
dotnet run --project src/Services/Screening.Orchestrator/FraudDetection.Screening.Orchestrator
dotnet run --project src/Services/Decision.Service/FraudDetection.Decision.Service
dotnet run --project src/Services/Audit.Projection/FraudDetection.Audit.Projection
dotnet run --project src/Services/Admin/FraudDetection.Admin.Bff
dotnet run --project src/Services/Screening.Api/FraudDetection.Screening.Api
```

Порты по умолчанию:
- Screening.Api: http://localhost:5101
- Decision.Service: http://localhost:5102
- Screening.Orchestrator: http://localhost:5103
- Audit.Projection: http://localhost:5104
- Admin.Bff: http://localhost:5100
- RabbitMQ UI: http://localhost:15672 (fraud/fraud)
- API docs (dev): http://localhost:5101/scalar/v1 и http://localhost:5100/scalar/v1

### 3. Admin UI

```bash
cd web/admin-ui
npm start
```

Откройте http://localhost:4200 (proxy на BFF).

**Test payment** в меню админки — форма и готовые сценарии (Approve / Review / Block) без curl.

### 4. Тест screening (curl)

```bash
curl -X POST http://localhost:5101/api/screenings \
  -H "Content-Type: application/json" \
  -d "{\"idempotencyKey\":\"test-1\",\"paymentId\":\"pay-001\",\"amount\":15000,\"currency\":\"USD\",\"payer\":{\"customerId\":\"c1\",\"accountId\":\"a1\",\"country\":\"US\"},\"payee\":{\"customerId\":\"c2\",\"accountId\":\"a2\",\"country\":\"RU\"},\"channel\":\"wire\",\"occurredAt\":\"2026-06-04T10:00:00Z\"}"
```

Ожидаемый результат: `Review` или `Block` (cross-border + high-risk country).

## Структура репозитория

| Путь | Назначение |
|------|------------|
| `src/BuildingBlocks/` | Messaging, Persistence, Caching, Observability |
| `src/Shared/` | Contracts, Events, Domain |
| `src/Services/` | Микросервисы |
| `web/admin-ui/` | Angular админка |
| `deploy/` | Docker Compose |

## Сборка

```bash
dotnet build FraudDetection.slnx
cd web/admin-ui && npm run build
```

## Следующие фазы

- Rules.Engine (JSON rules + velocity)
- Lists.Service (sanctions CSV)
- Scoring.Service (ML)
- Case.Management, OAuth для admin
