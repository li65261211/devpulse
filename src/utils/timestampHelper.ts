// Timestamp and World Timezone Matrix Utility

export interface TimezoneEntry {
  tz: string;
  label: string;
  formatted: string;
  offset: string;
}

export const TIMEZONES = [
  { tz: 'UTC', label: 'Coordinated Universal Time (UTC)' },
  { tz: 'Asia/Shanghai', label: 'Beijing / Shanghai (CST, UTC+8)' },
  { tz: 'Asia/Tokyo', label: 'Tokyo (JST, UTC+9)' },
  { tz: 'Europe/London', label: 'London (GMT / BST)' },
  { tz: 'Europe/Berlin', label: 'Berlin / Paris (CET, UTC+1)' },
  { tz: 'America/New_York', label: 'New York (EST / EDT, UTC-5)' },
  { tz: 'America/Los_Angeles', label: 'San Francisco (PST / PDT, UTC-8)' },
];

export function getRelativeTimeString(date: Date): string {
  const diffMs = date.getTime() - Date.now();
  const diffSec = Math.round(diffMs / 1000);
  const isFuture = diffSec > 0;
  const absSec = Math.abs(diffSec);

  if (absSec < 5) return 'just now';
  if (absSec < 60) return isFuture ? `in ${absSec} seconds` : `${absSec} seconds ago`;
  const absMin = Math.round(absSec / 60);
  if (absMin < 60) return isFuture ? `in ${absMin} minutes` : `${absMin} minutes ago`;
  const absHours = Math.round(absMin / 60);
  if (absHours < 24) return isFuture ? `in ${absHours} hours` : `${absHours} hours ago`;
  const absDays = Math.round(absHours / 24);
  return isFuture ? `in ${absDays} days` : `${absDays} days ago`;
}

export function parseTimestampInput(val: string): Date | null {
  const trimmed = val.trim();
  if (!trimmed) return null;

  // If pure number:
  if (/^\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10);
    // 10 digits = seconds
    if (trimmed.length <= 10) {
      return new Date(num * 1000);
    }
    // 13 digits = milliseconds
    if (trimmed.length <= 13) {
      return new Date(num);
    }
    // 16 digits = microseconds
    return new Date(Math.floor(num / 1000));
  }

  // Else parse as string date
  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) return null;
  return parsed;
}

export function getTimezoneMatrix(date: Date): TimezoneEntry[] {
  return TIMEZONES.map((item) => {
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: item.tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZoneName: 'short',
      }).format(date);

      const offsetParts = new Intl.DateTimeFormat('en-US', {
        timeZone: item.tz,
        timeZoneName: 'longOffset',
      }).formatToParts(date);
      const tzPart = offsetParts.find((p) => p.type === 'timeZoneName')?.value || '';

      return {
        tz: item.tz,
        label: item.label,
        formatted,
        offset: tzPart,
      };
    } catch {
      return {
        tz: item.tz,
        label: item.label,
        formatted: date.toLocaleString(),
        offset: '',
      };
    }
  });
}
