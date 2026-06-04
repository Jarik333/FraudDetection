const OUTCOME_LABELS: Record<string, string> = {
  approve: 'Одобрено',
  review: 'На проверке',
  block: 'Заблокировано',
  '0': 'Одобрено',
  '1': 'На проверке',
  '2': 'Заблокировано',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Ожидание',
  processing: 'Обработка',
  completed: 'Завершено',
  failed: 'Ошибка',
  '0': 'Ожидание',
  '1': 'Обработка',
  '2': 'Завершено',
  '3': 'Ошибка',
};

const REASON_LABELS: Record<string, string> = {
  HIGH_AMOUNT: 'Крупная сумма',
  CROSS_BORDER: 'Трансграничный перевод',
  HIGH_RISK_COUNTRY: 'Рисковая страна получателя',
};

const CHANNEL_LABELS: Record<string, string> = {
  wire: 'Банковский перевод',
  ach: 'ACH',
  card: 'Карта',
  sepa: 'SEPA',
};

export function formatOutcome(value: string | number | null | undefined): string {
  if (value == null || value === '') return '—';
  const key = String(value).toLowerCase();
  return OUTCOME_LABELS[key] ?? String(value);
}

export function formatStatus(value: string | number | null | undefined): string {
  if (value == null || value === '') return '—';
  const key = String(value).toLowerCase();
  return STATUS_LABELS[key] ?? String(value);
}

export function formatReason(code: string): string {
  return REASON_LABELS[code] ?? code;
}

export function formatReasons(codes: string[] | null | undefined): string {
  if (!codes?.length) return '—';
  return codes.map(formatReason).join(', ');
}

export function formatChannel(channel: string): string {
  return CHANNEL_LABELS[channel.toLowerCase()] ?? channel;
}

export function outcomeTone(value: string | number | null | undefined): 'approve' | 'review' | 'block' | 'neutral' {
  const key = String(value ?? '').toLowerCase();
  if (key === 'approve' || key === '0') return 'approve';
  if (key === 'review' || key === '1') return 'review';
  if (key === 'block' || key === '2') return 'block';
  return 'neutral';
}
