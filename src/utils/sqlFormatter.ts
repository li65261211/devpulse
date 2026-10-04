// SQL Formatter and Minifier Utility

const SQL_KEYWORDS = [
  'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN',
  'OUTER JOIN', 'CROSS JOIN', 'JOIN', 'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT',
  'OFFSET', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'CREATE TABLE',
  'ALTER TABLE', 'DROP TABLE', 'AS', 'IN', 'NOT IN', 'BETWEEN', 'LIKE', 'IS NULL',
  'IS NOT NULL', 'EXISTS', 'NOT EXISTS', 'UNION ALL', 'UNION', 'CASE', 'WHEN', 'THEN',
  'ELSE', 'END', 'DESC', 'ASC', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX'
];

export interface SqlFormatOptions {
  uppercaseKeywords?: boolean;
  indentSpaces?: number;
}

export function formatSql(sql: string, options: SqlFormatOptions = {}): string {
  const { uppercaseKeywords = true, indentSpaces = 2 } = options;
  const indent = ' '.repeat(indentSpaces);

  if (!sql.trim()) return '';

  // 1. Normalize linebreaks and whitespace
  let clean = sql.replace(/\s+/g, ' ').trim();

  // 2. Uppercase keywords if enabled
  if (uppercaseKeywords) {
    for (const kw of SQL_KEYWORDS) {
      const regex = new RegExp(`\\b${kw}\\b`, 'gi');
      clean = clean.replace(regex, kw);
    }
  }

  // 3. Newline breaks for major clauses
  const majorClauses = [
    'SELECT', 'FROM', 'WHERE', 'LEFT JOIN', 'RIGHT JOIN', 'INNER JOIN',
    'OUTER JOIN', 'JOIN', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT',
    'OFFSET', 'SET', 'VALUES', 'UNION ALL', 'UNION'
  ];

  for (const clause of majorClauses) {
    const regex = new RegExp(`(\\s*\\b${clause}\\b)`, 'g');
    clean = clean.replace(regex, `\n$1`);
  }

  // 4. Minor clauses (AND, OR, ON) get indent
  const subClauses = ['AND', 'OR', 'ON'];
  for (const sub of subClauses) {
    const regex = new RegExp(`(\\s*\\b${sub}\\b\\s+)`, 'g');
    clean = clean.replace(regex, `\n${indent}$1`);
  }

  // 5. Clean up multiple empty lines
  const lines = clean.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);

  // 6. Indent lines that are not major clauses
  const formattedLines: string[] = [];
  for (const line of lines) {
    const isMajor = majorClauses.some((kw) => line.startsWith(kw));
    if (isMajor) {
      formattedLines.push(line);
    } else {
      formattedLines.push(`${indent}${line}`);
    }
  }

  return formattedLines.join('\n');
}

export function minifySql(sql: string): string {
  return sql
    .replace(/--.*$/gm, '') // Remove single-line comments
    .replace(/\/\*[\s\S]*?\*\//g, '') // Remove multi-line comments
    .replace(/\s+/g, ' ')
    .trim();
}
