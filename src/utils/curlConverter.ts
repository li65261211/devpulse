// cURL Command Parser and Multi-Language Code Generator
import { encodeBase64 } from './crypto';

export interface ParsedCurl {
  url: string;
  method: string;
  headers: Record<string, string>;
  data?: string;
  auth?: { username: string; password?: string };
}

// Tokenize command line with shell quotes awareness
export function tokenizeCurl(curlString: string): string[] {
  const clean = curlString.replace(/\\\r?\n/g, ' ').trim();
  const tokens: string[] = [];
  let current = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];

    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
    } else if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    } else if (/\s/.test(char) && !inSingleQuote && !inDoubleQuote) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

export function parseCurl(curlString: string): ParsedCurl {
  const tokens = tokenizeCurl(curlString);
  let method = 'GET';
  let url = '';
  const headers: Record<string, string> = {};
  let data: string | undefined;
  let auth: { username: string; password?: string } | undefined;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];

    if (token === 'curl') continue;

    if (token === '-X' || token === '--request') {
      method = (tokens[++i] || 'GET').toUpperCase();
    } else if (token === '-H' || token === '--header') {
      const headerStr = tokens[++i] || '';
      const colonIdx = headerStr.indexOf(':');
      if (colonIdx > 0) {
        const key = headerStr.slice(0, colonIdx).trim();
        const val = headerStr.slice(colonIdx + 1).trim();
        headers[key] = val;
      }
    } else if (token === '-d' || token === '--data' || token === '--data-raw' || token === '--data-binary') {
      data = tokens[++i] || '';
      if (method === 'GET') method = 'POST';
    } else if (token === '-u' || token === '--user') {
      const cred = tokens[++i] || '';
      const [u, p] = cred.split(':');
      auth = { username: u, password: p };
    } else if (!token.startsWith('-') && !url) {
      url = token.replace(/^['"]|['"]$/g, '');
    }
  }

  return { url: url || 'https://api.example.com/v1/data', method, headers, data, auth };
}

// 1. JavaScript fetch
export function toFetch(parsed: ParsedCurl): string {
  const options: Record<string, unknown> = {
    method: parsed.method,
  };

  const headers = { ...parsed.headers };
  if (parsed.auth) {
    headers['Authorization'] = `Basic ${encodeBase64(`${parsed.auth.username}:${parsed.auth.password || ''}`)}`;
  }

  if (Object.keys(headers).length > 0) {
    options.headers = headers;
  }

  if (parsed.data) {
    try {
      // If it's valid JSON, format nicely
      const json = JSON.parse(parsed.data);
      return `const response = await fetch("${parsed.url}", {
  method: "${parsed.method}",
  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')},
  body: JSON.stringify(${JSON.stringify(json, null, 4).replace(/\n/g, '\n  ')})
});

const data = await response.json();
console.log(data);`;
    } catch {
      options.body = parsed.data;
    }
  }

  return `const response = await fetch("${parsed.url}", ${JSON.stringify(options, null, 2)});
const data = await response.json();
console.log(data);`;
}

// 2. JavaScript Axios
export function toAxios(parsed: ParsedCurl): string {
  const headers = { ...parsed.headers };
  let authStr = '';
  if (parsed.auth) {
    authStr = `\n  auth: {\n    username: "${parsed.auth.username}",\n    password: "${parsed.auth.password || ''}"\n  },`;
  }

  let dataStr = '';
  if (parsed.data) {
    try {
      const json = JSON.parse(parsed.data);
      dataStr = `\n  data: ${JSON.stringify(json, null, 4).replace(/\n/g, '\n  ')},`;
    } catch {
      dataStr = `\n  data: ${JSON.stringify(parsed.data)},`;
    }
  }

  return `import axios from 'axios';

const config = {
  method: '${parsed.method.toLowerCase()}',
  url: '${parsed.url}',
  headers: ${JSON.stringify(headers, null, 4).replace(/\n/g, '\n  ')},${authStr}${dataStr}
};

const response = await axios(config);
console.log(response.data);`;
}

// 3. Python Requests
export function toPythonRequests(parsed: ParsedCurl): string {
  const lines: string[] = ['import requests'];

  const headers = { ...parsed.headers };
  const hasHeaders = Object.keys(headers).length > 0;
  if (hasHeaders) {
    lines.push(`\nheaders = ${JSON.stringify(headers, null, 4)}`);
  }

  let dataArg = '';
  if (parsed.data) {
    try {
      const json = JSON.parse(parsed.data);
      lines.push(`\npayload = ${JSON.stringify(json, null, 4)}`);
      dataArg = ', json=payload';
    } catch {
      lines.push(`\npayload = """${parsed.data}"""`);
      dataArg = ', data=payload';
    }
  }

  let authArg = '';
  if (parsed.auth) {
    authArg = `, auth=('${parsed.auth.username}', '${parsed.auth.password || ''}')`;
  }

  const headersArg = hasHeaders ? ', headers=headers' : '';
  lines.push(`\nresponse = requests.${parsed.method.toLowerCase()}(`);
  lines.push(`    "${parsed.url}"${headersArg}${dataArg}${authArg}`);
  lines.push(`)\n`);
  lines.push(`print(response.status_code)`);
  lines.push(`print(response.json())`);

  return lines.join('\n');
}

// 4. Go net/http
export function toGolang(parsed: ParsedCurl): string {
  const hasBody = Boolean(parsed.data);
  const bodyDecl = hasBody
    ? `\tpayload := strings.NewReader(\`${parsed.data}\`)\n\treq, err := http.NewRequest("${parsed.method}", "${parsed.url}", payload)`
    : `\treq, err := http.NewRequest("${parsed.method}", "${parsed.url}", nil)`;

  const headerLines = Object.entries(parsed.headers)
    .map(([k, v]) => `\treq.Header.Set("${k}", "${v}")`)
    .join('\n');

  let authLine = '';
  if (parsed.auth) {
    authLine = `\treq.SetBasicAuth("${parsed.auth.username}", "${parsed.auth.password || ''}")\n`;
  }

  return `package main

import (
\t"fmt"
\t"io"
\t"net/http"
${hasBody ? '\t"strings"\n' : ''})

func main() {
\tclient := &http.Client{}
${bodyDecl}
\tif err != nil {
\t\tpanic(err)
\t}

${headerLines}
${authLine}
\tresp, err := client.Do(req)
\tif err != nil {
\t\tpanic(err)
\t}
\tdefer resp.Body.Close()

\tbodyText, err := io.ReadAll(resp.Body)
\tif err != nil {
\t\tpanic(err)
\t}
\tfmt.Printf("%s\\n", bodyText)
}`;
}
