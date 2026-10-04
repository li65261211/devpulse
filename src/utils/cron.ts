// Cron Expression Parser & Next Run Calculator

export interface CronInfo {
  isValid: boolean;
  explanation: string;
  nextDates: string[];
  error?: string;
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

  // Simple human explanation builder
  let desc = 'Runs ';
  if (min === '*' && hour === '*') {
    desc += 'every minute';
  } else if (min.startsWith('*/')) {
    desc += `every ${min.replace('*/', '')} minutes`;
  } else if (min !== '*' && hour === '*') {
    desc += `at minute ${min} of every hour`;
  } else if (min !== '*' && hour !== '*' && !hour.includes(',')) {
    desc += `at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}`;
  } else {
    desc += `at minute ${min}, hour ${hour}`;
  }

  if (dom === '*' && dow === '*') {
    desc += ' every day';
  } else if (dow === '1-5') {
    desc += ' every weekday (Monday through Friday)';
  } else if (dow !== '*') {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    desc += ` on ${dow.split(',').map(d => days[parseInt(d)] || d).join(', ')}`;
  } else if (dom !== '*') {
    desc += ` on day ${dom} of the month`;
  }

  if (mon !== '*') {
    desc += ` in month ${mon}`;
  }

  // Calculate next run dates (simulation for common patterns)
  const nextDates: string[] = [];
  const now = new Date();
  const cursor = new Date(now.getTime());
  cursor.setSeconds(0, 0);

  // Simple simulator stepping forward by minute
  let stepMinutes = 1;
  if (min.startsWith('*/')) {
    stepMinutes = parseInt(min.replace('*/', '')) || 1;
  }

  let safetyLimit = 0;
  while (nextDates.length < count && safetyLimit < 100000) {
    cursor.setMinutes(cursor.getMinutes() + stepMinutes);
    safetyLimit++;

    const cMin = cursor.getMinutes();
    const cHour = cursor.getHours();
    const cDom = cursor.getDate();
    const cMon = cursor.getMonth() + 1;
    const cDow = cursor.getDay();

    const matchMin = min === '*' || min.startsWith('*/') || min.split(',').map(Number).includes(cMin);
    const matchHour = hour === '*' || hour.split(',').map(Number).includes(cHour);
    const matchDom = dom === '*' || dom.split(',').map(Number).includes(cDom);
    const matchMon = mon === '*' || mon.split(',').map(Number).includes(cMon);
    
    let matchDow = dow === '*';
    if (dow === '1-5') matchDow = cDow >= 1 && cDow <= 5;
    else if (dow !== '*') matchDow = dow.split(',').map(Number).includes(cDow);

    if (matchMin && matchHour && matchDom && matchMon && matchDow) {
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
