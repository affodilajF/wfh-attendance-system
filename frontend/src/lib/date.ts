export const JAKARTA_TZ = 'Asia/Jakarta';

const ZONE_LABELS: Record<string, string> = {
  'Asia/Jakarta': 'WIB',
};

export function zoneLabel(timeZone: string, date: Date): string {
  if (ZONE_LABELS[timeZone]) return ZONE_LABELS[timeZone];
  const part = new Intl.DateTimeFormat('id-ID', { timeZone, timeZoneName: 'short' })
    .formatToParts(date)
    .find((p) => p.type === 'timeZoneName');
  return part?.value ?? '';
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseIsoDate(value: string): Date | undefined {
  if (!isIsoDate(value)) return undefined;
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function toIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function jakartaToday(now: Date = new Date()): Date {
  const [year, month, day] = jakartaDate(now).split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function jakartaDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: JAKARTA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function clockParts(date: Date): { time: string; zone: string } {
  const time = new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
  return { time, zone: zoneLabel(JAKARTA_TZ, date) };
}

export function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatTime(iso: string, timeZone: string = JAKARTA_TZ): string {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat('id-ID', { timeZone, hour: '2-digit', minute: '2-digit' }).format(date);
  return `${time} ${zoneLabel(timeZone, date)}`.trim();
}

export function formatTableDate(value: Date | string): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: JAKARTA_TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatHourMinute(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-GB', { timeZone: JAKARTA_TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(date);
}
