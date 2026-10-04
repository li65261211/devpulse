// Mock Data Synthesizer

export type MockTemplate = 'users' | 'products' | 'transactions' | 'serverLogs';

const FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Sam', 'Chris', 'Casey', 'Riley', 'Avery', 'Dakota'];
const LAST_NAMES = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Wilson', 'Anderson', 'Taylor'];
const DOMAINS = ['gmail.com', 'outlook.com', 'github.com', 'apple.com', 'cloudflare.com'];
const CITIES = ['San Francisco', 'New York', 'London', 'Tokyo', 'Berlin', 'Singapore', 'Sydney', 'Toronto'];
const PRODUCT_NAMES = ['Cloud Compute Node', 'Edge CDN Bandwidth', 'Quantum Encrypted Storage', 'AI Token Pack', 'High-Speed Proxy', 'Dedicated DB Instance'];
const STATUSES = ['active', 'pending', 'suspended', 'completed', 'failed'];
const HTTP_METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
const PATHS = ['/api/v1/users', '/api/v1/auth/login', '/api/v1/orders', '/metrics', '/healthz', '/v1/models/generate'];

function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMockRecords(template: MockTemplate, count: number): Record<string, unknown>[] {
  const records: Record<string, unknown>[] = [];
  const baseTime = Date.now();

  for (let i = 1; i <= count; i++) {
    const fn = getRandomItem(FIRST_NAMES);
    const ln = getRandomItem(LAST_NAMES);

    if (template === 'users') {
      records.push({
        id: 1000 + i,
        uuid: crypto.randomUUID(),
        name: `${fn} ${ln}`,
        email: `${fn.toLowerCase()}.${ln.toLowerCase()}${getRandomInt(10, 99)}@${getRandomItem(DOMAINS)}`,
        role: getRandomItem(['admin', 'developer', 'viewer', 'billing']),
        city: getRandomItem(CITIES),
        isActive: Math.random() > 0.15,
        creditBalance: getRandomInt(50, 5000),
        createdAt: new Date(baseTime - getRandomInt(1, 100) * 86400000).toISOString(),
      });
    } else if (template === 'products') {
      records.push({
        productId: `PROD-${getRandomInt(100, 999)}`,
        name: `${getRandomItem(PRODUCT_NAMES)} v${getRandomInt(1, 4)}`,
        sku: `SKU-${getRandomInt(10000, 99999)}`,
        priceUsd: parseFloat((Math.random() * 200 + 9.99).toFixed(2)),
        stock: getRandomInt(0, 500),
        tags: [getRandomItem(['cloud', 'saas', 'infra', 'devops'])],
        inStock: Math.random() > 0.1,
      });
    } else if (template === 'transactions') {
      records.push({
        txId: `TX-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
        userId: 1000 + getRandomInt(1, 50),
        amount: parseFloat((Math.random() * 800 + 5.0).toFixed(2)),
        currency: 'USD',
        status: getRandomItem(STATUSES),
        paymentMethod: getRandomItem(['Stripe', 'PayPal', 'Wire', 'ApplePay']),
        timestamp: new Date(baseTime - getRandomInt(1, 3000) * 60000).toISOString(),
      });
    } else if (template === 'serverLogs') {
      const code = getRandomItem([200, 200, 201, 204, 400, 401, 404, 500, 502]);
      records.push({
        traceId: crypto.randomUUID().replace(/-/g, '').slice(0, 16),
        method: getRandomItem(HTTP_METHODS),
        endpoint: getRandomItem(PATHS),
        statusCode: code,
        latencyMs: getRandomInt(5, 450),
        clientIp: `${getRandomInt(10, 220)}.${getRandomInt(0, 255)}.${getRandomInt(0, 255)}.${getRandomInt(1, 254)}`,
        timestamp: new Date(baseTime - i * 15000).toISOString(),
      });
    }
  }

  return records;
}

export function exportToSqlInsert(tableName: string, records: Record<string, unknown>[]): string {
  if (records.length === 0) return '-- No records to export';
  const keys = Object.keys(records[0]);
  const columns = keys.map((k) => `\`${k}\``).join(', ');

  const valuesList = records.map((rec) => {
    const row = keys.map((k) => {
      const val = rec[k];
      if (val === null || val === undefined) return 'NULL';
      if (typeof val === 'number') return val;
      if (typeof val === 'boolean') return val ? 1 : 0;
      if (typeof val === 'object') return `'${JSON.stringify(val).replace(/'/g, "''")}'`;
      return `'${String(val).replace(/'/g, "''")}'`;
    }).join(', ');
    return `  (${row})`;
  });

  return `INSERT INTO \`${tableName}\` (${columns}) VALUES\n${valuesList.join(',\n')};`;
}
