// Diff Inspector Utility - Line-by-Line Difference Calculator

export interface DiffLine {
  type: 'added' | 'removed' | 'unchanged';
  content: string;
  leftLineNumber?: number;
  rightLineNumber?: number;
}

export function computeLineDiff(originalText: string, modifiedText: string, ignoreWhitespace = false): {
  diffs: DiffLine[];
  additions: number;
  deletions: number;
} {
  const origLines = originalText.split(/\r?\n/);
  const modLines = modifiedText.split(/\r?\n/);

  // Standard Myers / LCS Dynamic Programming table
  const n = origLines.length;
  const m = modLines.length;

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const a = ignoreWhitespace ? origLines[i - 1].trim() : origLines[i - 1];
      const b = ignoreWhitespace ? modLines[j - 1].trim() : modLines[j - 1];
      if (a === b) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  // Backtrack to find diff
  const diffs: DiffLine[] = [];
  let i = n;
  let j = m;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const a = ignoreWhitespace ? origLines[i - 1].trim() : origLines[i - 1];
      const b = ignoreWhitespace ? modLines[j - 1].trim() : modLines[j - 1];
      if (a === b) {
        diffs.unshift({
          type: 'unchanged',
          content: origLines[i - 1],
          leftLineNumber: i,
          rightLineNumber: j,
        });
        i--;
        j--;
        continue;
      }
    }

    if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diffs.unshift({
        type: 'added',
        content: modLines[j - 1],
        rightLineNumber: j,
      });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      diffs.unshift({
        type: 'removed',
        content: origLines[i - 1],
        leftLineNumber: i,
      });
      i--;
    }
  }

  const additions = diffs.filter((d) => d.type === 'added').length;
  const deletions = diffs.filter((d) => d.type === 'removed').length;

  return { diffs, additions, deletions };
}
