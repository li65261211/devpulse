import { describe, it, expect } from 'vitest';
import { computeLineDiff } from '../diffHelper';

describe('computeLineDiff', () => {
  it('detects unchanged content when texts are identical', () => {
    const text = 'line 1\nline 2';
    const result = computeLineDiff(text, text);
    expect(result.additions).toBe(0);
    expect(result.deletions).toBe(0);
    expect(result.diffs.every((d) => d.type === 'unchanged')).toBe(true);
  });

  it('detects additions and deletions accurately', () => {
    const orig = 'apple\nbanana';
    const mod = 'apple\norange\nbanana';
    const result = computeLineDiff(orig, mod);
    expect(result.additions).toBe(1);
    expect(result.deletions).toBe(0);
  });

  it('handles empty inputs', () => {
    const result = computeLineDiff('', '');
    expect(result.additions).toBe(0);
    expect(result.deletions).toBe(0);
  });
});
