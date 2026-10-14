import { describe, it, expect } from 'vitest';
import { formatSql, minifySql } from '../sqlFormatter';
import { parseCronExpression } from '../cron';
import { encodeBase64, decodeBase64, encodeUrl, decodeUrl, simpleMd5 } from '../crypto';
import { parseJwt } from '../jwt';

describe('sqlFormatter', () => {
  it('uppercases keywords and formats clauses', () => {
    const raw = 'select id, name from users where status = 1';
    const formatted = formatSql(raw);
    expect(formatted).toContain('SELECT');
    expect(formatted).toContain('FROM');
    expect(formatted).toContain('WHERE');
  });

  it('minifies SQL correctly removing extra whitespace', () => {
    const raw = 'SELECT  *\nFROM   users   WHERE id = 1';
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

  it('detects invalid cron field length', () => {
    const res = parseCronExpression('* * *');
    expect(res.isValid).toBe(false);
    expect(res.error).toBeDefined();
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

  it('generates consistent MD5 checksums', () => {
    expect(simpleMd5('hello')).toBe('5d41402abc4b2a76b9719d911017c592');
  });
});

describe('jwt', () => {
  it('rejects malformed tokens', () => {
    const parsed = parseJwt('not-a-token');
    expect(parsed.isValidStructure).toBe(false);
  });

  it('parses valid 3-part token payload', () => {
    // header: {"alg":"none","typ":"JWT"} -> eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0
    // payload: {"sub":"12345","name":"DevPulse"} -> eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJEZXZQdWxzZSJ9
    const sampleJwt = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiIxMjM0NSIsIm5hbWUiOiJEZXZQdWxzZSJ9.';
    const parsed = parseJwt(sampleJwt);
    expect(parsed.isValidStructure).toBe(true);
    expect(parsed.payload?.name).toBe('DevPulse');
  });
});
