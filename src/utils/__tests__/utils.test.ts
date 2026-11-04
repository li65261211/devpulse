import { describe, it, expect } from 'vitest';
import { formatSql, minifySql } from '../sqlFormatter';
import { parseCronExpression } from '../cron';
import { encodeBase64, decodeBase64, encodeUrl, decodeUrl, simpleMd5 } from '../crypto';
import { parseJwt } from '../jwt';
import { convertJson } from '../typeConverter';
import { parseCurl, toFetch, toPythonRequests, toGolang } from '../curlConverter';
import { parseTimestampInput, getRelativeTimeString, getTimezoneMatrix } from '../timestampHelper';
import { generateMockRecords, exportToSqlInsert } from '../mockGenerator';

describe('sqlFormatter', () => {
  it('uppercases keywords and formats clauses', () => {
    const raw = 'select id, name from users where status = 1';
    const formatted = formatSql(raw);
    expect(formatted).toContain('SELECT');
    expect(formatted).toContain('FROM');
    expect(formatted).toContain('WHERE');
  });

  it('preserves string literals containing keywords without uppercase or linebreaks', () => {
    const raw = "SELECT * FROM logs WHERE message = 'please select an option and click next'";
    const formatted = formatSql(raw);
    expect(formatted).toContain("'please select an option and click next'");
  });

  it('minifies SQL correctly removing extra whitespace and comments', () => {
    const raw = 'SELECT  *\n-- line comment\nFROM   users /* block comment */  WHERE id = 1';
    const minified = minifySql(raw);
    expect(minified).toBe('SELECT * FROM users WHERE id = 1');
  });
});

describe('cron', () => {
  it('parses valid cron expression and provides human explanation', () => {
    const res = parseCronExpression('* * * * *', 5);
    expect(res.isValid).toBe(true);
    expect(res.explanation).toContain('every minute');
    expect(res.nextDates.length).toBe(5);
  });

  it('correctly calculates step expressions like */15', () => {
    const res = parseCronExpression('*/15 * * * *', 4);
    expect(res.isValid).toBe(true);
    expect(res.explanation).toContain('every 15 minutes');
    expect(res.nextDates.length).toBe(4);
  });

  it('detects invalid cron field length and invalid ranges', () => {
    const res1 = parseCronExpression('* * *');
    expect(res1.isValid).toBe(false);
    expect(res1.error).toBeDefined();

    const res2 = parseCronExpression('99 * * * *');
    expect(res2.isValid).toBe(false);
  });
});

describe('crypto & codecs', () => {
  it('encodes and decodes base64 with unicode support', () => {
    const text = 'Hello 世界 🚀';
    const encoded = encodeBase64(text);
    const decoded = decodeBase64(encoded);
    expect(decoded).toBe(text);
  });

  it('encodes and decodes URL parameters', () => {
    const raw = 'key=foo&bar=你好';
    const encoded = encodeUrl(raw);
    const decoded = decodeUrl(encoded);
    expect(decoded).toBe(raw);
  });

  it('generates consistent MD5 checksums for ASCII and UTF-8 Unicode', () => {
    expect(simpleMd5('hello')).toBe('5d41402abc4b2a76b9719d911017c592');
    expect(simpleMd5('Hello 世界 🚀')).toBe('ab52f6c71da9a6197ba1776d32d6529d');
  });
});

describe('jwt', () => {
  it('rejects malformed tokens', () => {
    const parsed = parseJwt('not-a-token');
    expect(parsed.isValidStructure).toBe(false);
  });

  it('parses valid 3-part token payload', () => {
    const sampleJwt = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJEZXZQdWxzZSJ9.';
    const parsed = parseJwt(sampleJwt);
    expect(parsed.isValidStructure).toBe(true);
    expect(parsed.payload?.name).toBe('DevPulse');
  });
});

describe('typeConverter', () => {
  const sampleJson = JSON.stringify({
    'user-id': 101,
    'type': 'admin',
    'from': 'web',
    'isActive': true,
  });

  it('escapes non-identifier keys in TypeScript', () => {
    const ts = convertJson(sampleJson, 'typescript');
    expect(ts.output).toContain('"user-id": number;');
    expect(ts.output).toContain('type: string;');
  });

  it('handles Rust raw identifiers and serde rename', () => {
    const rust = convertJson(sampleJson, 'rust');
    expect(rust.output).toContain('r#type: String');
    expect(rust.output).toContain('#[serde(rename = "user-id")]');
  });

  it('uses Pydantic Field alias for keywords and hyphenated keys', () => {
    const py = convertJson(sampleJson, 'pydantic');
    expect(py.output).toContain('from_: str = Field(alias="from")');
    expect(py.output).toContain('Field(alias="user-id")');
  });

  it('generates valid SQL DDL tables', () => {
    const sql = convertJson(sampleJson, 'sql', 'users');
    expect(sql.output).toContain('CREATE TABLE IF NOT EXISTS `users`');
    expect(sql.output).toContain('`user_id` BIGINT');
  });
});

describe('curlConverter', () => {
  it('parses curl command and generates fetch and python code', () => {
    const curl = `curl -X POST "https://api.example.com/login" -H "Content-Type: application/json" -d '{"user":"alice"}'`;
    const parsed = parseCurl(curl);
    expect(parsed.method).toBe('POST');
    expect(parsed.url).toBe('https://api.example.com/login');
    expect(parsed.headers['Content-Type']).toBe('application/json');

    const fetchCode = toFetch(parsed);
    expect(fetchCode).toContain('await fetch("https://api.example.com/login"');
    expect(fetchCode).toContain('method: "POST"');

    const pyCode = toPythonRequests(parsed);
    expect(pyCode).toContain('requests.post');

    const goCode = toGolang(parsed);
    expect(goCode).toContain('http.NewRequest("POST"');
  });
});

describe('timestampHelper', () => {
  it('parses numeric epoch timestamps (seconds, ms, us)', () => {
    const dateSec = parseTimestampInput('1700000000');
    expect(dateSec).not.toBeNull();
    expect(dateSec?.getTime()).toBe(1700000000 * 1000);

    const dateMs = parseTimestampInput('1700000000000');
    expect(dateMs?.getTime()).toBe(1700000000000);
  });

  it('computes relative time strings', () => {
    const past = new Date(Date.now() - 1000 * 60 * 5);
    expect(getRelativeTimeString(past)).toBe('5 minutes ago');
  });

  it('generates timezone matrix', () => {
    const matrix = getTimezoneMatrix(new Date());
    expect(matrix.length).toBe(7);
    expect(matrix.some((m) => m.tz === 'UTC')).toBe(true);
  });
});

describe('mockGenerator', () => {
  it('generates records and exports to SQL INSERT', () => {
    const records = generateMockRecords('users', 3);
    expect(records.length).toBe(3);
    expect(records[0]).toHaveProperty('name');
    expect(records[0]).toHaveProperty('email');

    const sql = exportToSqlInsert('users', records);
    expect(sql).toContain('INSERT INTO `users`');
    expect(sql).toContain('VALUES');
  });
});
