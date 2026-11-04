// Cron Expression Parser & Next Run Calculator

export interface CronInfo {
  isValid: boolean;
  explanation: string;
  nextDates: string[];
  error?: string;
}

export function parseCronField(field: string, minVal: number, maxVal: number): Set<number> | null {
  const allowed = new Set<number>();
  const items = field.split(',');

  for (const item of items) {
    if (!item) return null;
    if (item === '*') {
      for (let i = minVal; i <= maxVal; i++) allowed.add(i);
      continue;
    }

    // Step pattern: */n or start-end/n or num/n
    const stepMatch = item.match(/^(\*|\d+-\d+|\d+)\/(\d+)$/);
    if (stepMatch) {
      const base = stepMatch[1];
      const step = parseInt(stepMatch[2], 10);
      if (step <= 0 || isNaN(step)) return null;

      let start = minVal;
      let end = maxVal;

      if (base !== '*') {
        if (base.includes('-')) {
          const [s, e] = base.split('-').map(Number);
          start = s;
          end = e;
        } else {
          start = parseInt(base, 10);
        }
      }

      if (isNaN(start) || isNaN(end) || start < minVal || end > maxVal || start > end) {
        return null;
      }

      for (let i = start; i <= end; i += step) {
        allowed.add(i);
      }
      continue;
    }

    // Range pattern: start-end
    const rangeMatch = item.match(/^(\d+)-(\d+)$/);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (isNaN(start) || isNaN(end) || start < minVal || end > maxVal || start > end) {
        return null;
      }
      for (let i = start; i <= end; i++) {
        allowed.add(i);
      }
      continue;
    }

    // Single number
    if (/^\d+$/.test(item)) {
      const val = parseInt(item, 10);
      // For day of week, 7 is standardly accepted as Sunday (same as 0)
      if (minVal === 0 && maxVal === 6 && val === 7) {
        allowed.add(0);
        continue;
      }
      if (val < minVal || val > maxVal) return null;
      allowed.add(val);
      continue;
    }

    return null;
  }

  return allowed;
}

function explainCron(min: string, hour: string, dom: string, mon: string, dow: string): string {
  let desc = 'Runs ';

  // Minute & Hour
  if (min === '*' && hour === '*') {
    desc += 'every minute';
  } else if (min.startsWith('*/') && hour === '*') {
    desc += `every ${min.replace('*/', '')} minutes`;
  } else if (min === '0' && hour === '*') {
    desc += 'at the start of every hour';
  } else if (min === '0' && hour.startsWith('*/')) {
    desc += `every ${hour.replace('*/', '')} hours on the hour`;
  } else if (!min.includes('*') && !min.includes('/') && !min.includes(',') && !hour.includes('*') && !hour.includes('/') && !hour.includes(',')) {
    desc += `at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
  } else {
    desc += `at minute ${min}, hour ${hour}`;
  }

  // Day of month & Day of week
  if (dom === '*' && dow === '*') {
    desc += ' every day';
  } else if (dow === '1-5' && dom === '*') {
    desc += ' every weekday (Monday through Friday)';
  } else if (dow !== '*' && dom === '*') {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const daysStr = dow.split(',').map((d) => {
      const num = parseInt(d, 10);
      return (num >= 0 && num <= 6) ? dayNames[num] : (num === 7 ? 'Sun' : d);
    }).join(', ');
    desc += ` on ${daysStr}`;
  } else if (dom !== '*' && dow === '*') {
    desc += ` on day ${dom} of the month`;
  } else {
    desc += ` on day ${dom} of month and day-of-week ${dow}`;
  }

  // Month
  if (mon !== '*') {
    desc += ` in month ${mon}`;
  }

  return desc;
}

export function parseCronExpression(expression: string, count = 10): CronInfo {
  const parts = expression.trim().split(/\s+/);
  if (parts.length !== 5) {
    return {
      isValid: false,
      explanation: 'Cron expression must contain exactly 5 fields: minute, hour, day-of-month, month, day-of-week',
      nextDates: [],
      error: 'Invalid field count (expected 5 fields, got ' + parts.length + ')',
    };
  }

  const [min, hour, dom, mon, dow] = parts;

  const allowedMin = parseCronField(min, 0, 59);
  const allowedHour = parseCronField(hour, 0, 23);
  const allowedDom = parseCronField(dom, 1, 31);
  const allowedMon = parseCronField(mon, 1, 12);
  const allowedDow = parseCronField(dow, 0, 6);

  if (!allowedMin || !allowedHour || !allowedDom || !allowedMon || !allowedDow) {
    return {
      isValid: false,
      explanation: 'Invalid cron field syntax or values out of allowed range',
      nextDates: [],
      error: 'Invalid cron field values or range syntax',
    };
  }

  const desc = explainCron(min, hour, dom, mon, dow);

  // Calculate next run dates accurately minute by minute
  const nextDates: string[] = [];
  const now = new Date();
  const cursor = new Date(now.getTime());
  cursor.setSeconds(0, 0);

  let safetyLimit = 0;
  const maxIterations = 525600; // Up to 1 year of minutes

  while (nextDates.length < count && safetyLimit < maxIterations) {
    cursor.setMinutes(cursor.getMinutes() + 1);
    safetyLimit++;

    const cMin = cursor.getMinutes();
    if (!allowedMin.has(cMin)) continue;

    const cHour = cursor.getHours();
    if (!allowedHour.has(cHour)) continue;

    const cMon = cursor.getMonth() + 1;
    if (!allowedMon.has(cMon)) continue;

    const cDom = cursor.getDate();
    const cDow = cursor.getDay();

    let matchDay = false;
    if (dom === '*' && dow === '*') {
      matchDay = true;
    } else if (dom !== '*' && dow === '*') {
      matchDay = allowedDom.has(cDom);
    } else if (dom === '*' && dow !== '*') {
      matchDay = allowedDow.has(cDow);
    } else {
      matchDay = allowedDom.has(cDom) || allowedDow.has(cDow);
    }

    if (matchDay) {
      nextDates.push(cursor.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short',
        hour12: false
      }));
    }
  }

  return {
    isValid: true,
    explanation: desc,
    nextDates,
  };
}

export const COMMON_CRON_PRESETS = [
  { label: 'Every minute', expr: '* * * * *' },
  { label: 'Every 5 minutes', expr: '*/5 * * * *' },
  { label: 'Every hour at :00', expr: '0 * * * *' },
  { label: 'Every midnight (00:00)', expr: '0 0 * * *' },
  { label: 'Every weekday 09:00', expr: '0 9 * * 1-5' },
  { label: 'Every Sunday midnight', expr: '0 0 * * 0' },
  { label: '1st of every month at 00:00', expr: '0 0 1 * *' },
];
