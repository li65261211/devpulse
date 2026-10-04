export type ToolId =
  | 'type-converter'
  | 'jwt-studio'
  | 'regex-workbench'
  | 'cron-inspector'
  | 'crypto-codec'
  | 'mock-generator'
  | 'diff-inspector'
  | 'curl-converter'
  | 'sql-formatter'
  | 'timestamp-matrix';

export interface ToolDef {
  id: ToolId;
  name: string;
  category: 'code' | 'security' | 'syntax' | 'data';
  description: string;
  badge?: string;
  keywords: string[];
}

export const TOOLS_LIST: ToolDef[] = [
  {
    id: 'type-converter',
    name: 'Type & Contract Converter',
    category: 'code',
    description: 'Transform JSON into TypeScript, Go Struct, Rust Struct, Pydantic, and SQL DDL',
    badge: 'AST',
    keywords: ['json', 'typescript', 'go', 'golang', 'rust', 'pydantic', 'python', 'sql', 'ddl', 'schema', 'type'],
  },
  {
    id: 'diff-inspector',
    name: 'Text & Code Diff Inspector',
    category: 'code',
    description: 'Side-by-side and unified line diff comparison with addition/deletion metrics',
    badge: 'Diff',
    keywords: ['diff', 'compare', 'merge', 'patch', 'git', 'changes', 'text', 'code'],
  },
  {
    id: 'curl-converter',
    name: 'cURL Command to Code',
    category: 'code',
    description: 'Convert raw cURL requests to JavaScript (fetch/axios), Python (requests), and Go',
    badge: 'cURL',
    keywords: ['curl', 'fetch', 'axios', 'python', 'requests', 'golang', 'api', 'http', 'request'],
  },
  {
    id: 'sql-formatter',
    name: 'SQL Formatter & Minifier',
    category: 'syntax',
    description: 'Beautify complex SQL queries, uppercase keywords, and minify for inline code',
    badge: 'SQL',
    keywords: ['sql', 'format', 'beautify', 'minify', 'mysql', 'postgres', 'query', 'database'],
  },
  {
    id: 'jwt-studio',
    name: 'JWT Studio & Inspector',
    category: 'security',
    description: 'Decode header & payload, check expiration, and verify HS256 signatures locally',
    badge: 'Security',
    keywords: ['jwt', 'token', 'auth', 'bearer', 'decode', 'verify', 'signature', 'hmac', 'sha256'],
  },
  {
    id: 'regex-workbench',
    name: 'Regex Workbench',
    category: 'syntax',
    description: 'Real-time regular expression tester with capture groups and common presets',
    keywords: ['regex', 'regexp', 'match', 'test', 'pattern', 'email', 'url', 'replace'],
  },
  {
    id: 'cron-inspector',
    name: 'Cron Timeline Inspector',
    category: 'syntax',
    description: 'Plain English explanations of Cron expressions & calculate the next 10 executions',
    keywords: ['cron', 'schedule', 'job', 'timer', 'crontab', 'timeline', 'interval'],
  },
  {
    id: 'timestamp-matrix',
    name: 'Timestamp & Timezone Matrix',
    category: 'syntax',
    description: 'High-precision epoch timestamps, multi-timezone matrix, and relative time calculation',
    badge: 'Time',
    keywords: ['timestamp', 'epoch', 'unix', 'timezone', 'utc', 'date', 'time', 'iso8601'],
  },
  {
    id: 'crypto-codec',
    name: 'Crypto & Codec Suite',
    category: 'security',
    description: 'Unicode-safe Base64, URL encode/decode, SHA-256/512/MD5 hashes, and UUIDs',
    keywords: ['base64', 'url', 'hash', 'sha256', 'sha512', 'md5', 'uuid', 'secret', 'encode', 'decode'],
  },
  {
    id: 'mock-generator',
    name: 'Mock Data Synthesizer',
    category: 'data',
    description: 'Generate realistic mock datasets (Users, Products, Orders, Logs) & export to SQL/JSON',
    badge: 'Mock',
    keywords: ['mock', 'fake', 'faker', 'data', 'generate', 'sql', 'insert', 'seed', 'dataset'],
  },
];
