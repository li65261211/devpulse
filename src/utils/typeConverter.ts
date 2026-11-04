// JSON to Multi-language Type & Contract Converter

type TargetLang = 'typescript' | 'go' | 'rust' | 'pydantic' | 'sql';

export interface ConvertOptions {
  rootName?: string;
  targetLang: TargetLang;
}

const RUST_KEYWORDS = new Set([
  'as', 'break', 'const', 'continue', 'crate', 'else', 'enum', 'extern',
  'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop', 'match', 'mod',
  'move', 'mut', 'pub', 'ref', 'return', 'self', 'Self', 'static', 'struct',
  'super', 'trait', 'true', 'type', 'unsafe', 'use', 'where', 'while',
  'async', 'await', 'dyn', 'try'
]);

const PYTHON_KEYWORDS = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break',
  'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally',
  'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal',
  'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield'
]);

function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toSnakeCase(str: string): string {
  return str
    .replace(/[- \t]+/g, '_')
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/_+/g, '_')
    .replace(/^_/, '')
    .replace(/_$/, '');
}

function toCamelCase(str: string): string {
  return str.replace(/([-_][a-z])/ig, ($1) => {
    return $1.toUpperCase()
      .replace('-', '')
      .replace('_', '');
  });
}

function toValidTsProperty(key: string): string {
  if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)) {
    return key;
  }
  return JSON.stringify(key);
}

function toValidGoIdentifier(str: string): string {
  const cleaned = toCamelCase(str).replace(/[^a-zA-Z0-9]/g, '');
  const cap = capitalize(cleaned);
  if (!cap) return 'Field';
  if (/^[0-9]/.test(cap)) return `Field${cap}`;
  return cap;
}

function toValidRustIdentifier(key: string): { ident: string; renameAttr?: string } {
  let snake = toSnakeCase(key).replace(/[^a-z0-9_]/g, '_');
  if (/^[0-9]/.test(snake)) snake = `field_${snake}`;
  if (!snake) snake = 'field';

  const isKw = RUST_KEYWORDS.has(snake);
  const ident = isKw ? `r#${snake}` : snake;
  const renameAttr = (snake !== key) ? `#[serde(rename = ${JSON.stringify(key)})]` : undefined;

  return { ident, renameAttr };
}

function toValidPythonIdentifier(key: string): { ident: string; alias?: string } {
  let snake = toSnakeCase(key).replace(/[^a-z0-9_]/g, '_');
  if (/^[0-9]/.test(snake)) snake = `field_${snake}`;
  if (!snake) snake = 'field';

  if (PYTHON_KEYWORDS.has(snake)) {
    return { ident: `${snake}_`, alias: key };
  }
  if (snake !== key) {
    return { ident: snake, alias: key };
  }
  return { ident: snake };
}

function inferType(val: unknown): string {
  if (val === null) return 'null';
  if (Array.isArray(val)) return 'array';
  const t = typeof val;
  if (t === 'number') {
    return Number.isInteger(val) ? 'integer' : 'float';
  }
  return t;
}

// 1. TypeScript Generator
export function jsonToTypeScript(jsonObj: unknown, rootName = 'Root'): string {
  const definitions: string[] = [];
  const processed = new Set<string>();

  function generateInterface(name: string, obj: Record<string, unknown>): string {
    const pascalName = capitalize(toValidGoIdentifier(name));
    if (processed.has(pascalName)) return pascalName;
    processed.add(pascalName);

    const lines: string[] = [];
    lines.push(`export interface ${pascalName} {`);

    for (const [key, value] of Object.entries(obj)) {
      const type = inferType(value);
      let tsType = 'any';

      if (type === 'string') {
        tsType = 'string';
      } else if (type === 'integer' || type === 'float') {
        tsType = 'number';
      } else if (type === 'boolean') {
        tsType = 'boolean';
      } else if (type === 'null') {
        tsType = 'string | null';
      } else if (type === 'array') {
        const arr = value as unknown[];
        if (arr.length === 0) {
          tsType = 'any[]';
        } else {
          const elemType = inferType(arr[0]);
          if (elemType === 'object' && arr[0] !== null) {
            const nestedName = `${pascalName}${capitalize(toValidGoIdentifier(key))}Item`;
            generateInterface(nestedName, arr[0] as Record<string, unknown>);
            tsType = `${nestedName}[]`;
          } else if (elemType === 'integer' || elemType === 'float') {
            tsType = 'number[]';
          } else {
            tsType = `${elemType}[]`;
          }
        }
      } else if (type === 'object' && value !== null) {
        const nestedName = `${pascalName}${capitalize(toValidGoIdentifier(key))}`;
        generateInterface(nestedName, value as Record<string, unknown>);
        tsType = nestedName;
      }

      lines.push(`  ${toValidTsProperty(key)}: ${tsType};`);
    }

    lines.push(`}`);
    definitions.push(lines.join('\n'));
    return pascalName;
  }

  if (Array.isArray(jsonObj)) {
    if (jsonObj.length > 0 && typeof jsonObj[0] === 'object' && jsonObj[0] !== null) {
      generateInterface(`${rootName}Item`, jsonObj[0] as Record<string, unknown>);
      definitions.push(`export type ${rootName} = ${rootName}Item[];`);
    } else {
      definitions.push(`export type ${rootName} = any[];`);
    }
  } else if (typeof jsonObj === 'object' && jsonObj !== null) {
    generateInterface(rootName, jsonObj as Record<string, unknown>);
  } else {
    return `// Invalid JSON object root`;
  }

  return definitions.join('\n\n');
}

// 2. Go Struct Generator
export function jsonToGo(jsonObj: unknown, rootName = 'Root'): string {
  const structs: string[] = [];
  const processed = new Set<string>();

  function generateStruct(name: string, obj: Record<string, unknown>): string {
    const structName = capitalize(toValidGoIdentifier(name));
    if (processed.has(structName)) return structName;
    processed.add(structName);

    const fields: string[] = [];
    fields.push(`type ${structName} struct {`);

    for (const [key, value] of Object.entries(obj)) {
      const fieldName = toValidGoIdentifier(key);
      const type = inferType(value);
      let goType = 'any';

      if (type === 'string') {
        goType = 'string';
      } else if (type === 'integer') {
        goType = 'int64';
      } else if (type === 'float') {
        goType = 'float64';
      } else if (type === 'boolean') {
        goType = 'bool';
      } else if (type === 'null') {
        goType = '*string';
      } else if (type === 'array') {
        const arr = value as unknown[];
        if (arr.length === 0) {
          goType = '[]any';
        } else {
          const elemType = inferType(arr[0]);
          if (elemType === 'object' && arr[0] !== null) {
            const nested = `${structName}${toValidGoIdentifier(key)}Item`;
            generateStruct(nested, arr[0] as Record<string, unknown>);
            goType = `[]${nested}`;
          } else if (elemType === 'integer') {
            goType = '[]int64';
          } else if (elemType === 'float') {
            goType = '[]float64';
          } else if (elemType === 'boolean') {
            goType = '[]bool';
          } else {
            goType = '[]string';
          }
        }
      } else if (type === 'object' && value !== null) {
        const nested = `${structName}${toValidGoIdentifier(key)}`;
        generateStruct(nested, value as Record<string, unknown>);
        goType = nested;
      }

      fields.push(`\t${fieldName.padEnd(16)} ${goType.padEnd(16)} \`json:"${key.replace(/"/g, '\\"')}" db:"${toSnakeCase(key)}"\``);
    }

    fields.push(`}`);
    structs.push(fields.join('\n'));
    return structName;
  }

  if (Array.isArray(jsonObj)) {
    if (jsonObj.length > 0 && typeof jsonObj[0] === 'object') {
      generateStruct(`${rootName}Item`, jsonObj[0] as Record<string, unknown>);
      structs.push(`type ${rootName} []${rootName}Item`);
    } else {
      structs.push(`type ${rootName} []any`);
    }
  } else if (typeof jsonObj === 'object' && jsonObj !== null) {
    generateStruct(rootName, jsonObj as Record<string, unknown>);
  }

  return structs.join('\n\n');
}

// 3. Rust Struct Generator
export function jsonToRust(jsonObj: unknown, rootName = 'Root'): string {
  const structs: string[] = [];
  const processed = new Set<string>();

  function generateStruct(name: string, obj: Record<string, unknown>): string {
    const structName = capitalize(toValidGoIdentifier(name));
    if (processed.has(structName)) return structName;
    processed.add(structName);

    const fields: string[] = [];
    fields.push(`#[derive(Default, Debug, Clone, PartialEq, Serialize, Deserialize)]`);
    fields.push(`pub struct ${structName} {`);

    for (const [key, value] of Object.entries(obj)) {
      const { ident, renameAttr } = toValidRustIdentifier(key);
      const type = inferType(value);
      let rustType = 'serde_json::Value';

      if (type === 'string') {
        rustType = 'String';
      } else if (type === 'integer') {
        rustType = 'i64';
      } else if (type === 'float') {
        rustType = 'f64';
      } else if (type === 'boolean') {
        rustType = 'bool';
      } else if (type === 'null') {
        rustType = 'Option<String>';
      } else if (type === 'array') {
        const arr = value as unknown[];
        if (arr.length === 0) {
          rustType = 'Vec<serde_json::Value>';
        } else {
          const elemType = inferType(arr[0]);
          if (elemType === 'object' && arr[0] !== null) {
            const nested = `${structName}${capitalize(toValidGoIdentifier(key))}Item`;
            generateStruct(nested, arr[0] as Record<string, unknown>);
            rustType = `Vec<${nested}>`;
          } else if (elemType === 'integer') {
            rustType = 'Vec<i64>';
          } else if (elemType === 'float') {
            rustType = 'Vec<f64>';
          } else if (elemType === 'boolean') {
            rustType = 'Vec<bool>';
          } else {
            rustType = 'Vec<String>';
          }
        }
      } else if (type === 'object' && value !== null) {
        const nested = `${structName}${capitalize(toValidGoIdentifier(key))}`;
        generateStruct(nested, value as Record<string, unknown>);
        rustType = nested;
      }

      if (renameAttr) {
        fields.push(`    ${renameAttr}`);
      }
      fields.push(`    pub ${ident}: ${rustType},`);
    }

    fields.push(`}`);
    structs.push(fields.join('\n'));
    return structName;
  }

  if (typeof jsonObj === 'object' && jsonObj !== null && !Array.isArray(jsonObj)) {
    generateStruct(rootName, jsonObj as Record<string, unknown>);
  }

  return structs.join('\n\n');
}

// 4. Python Pydantic v2 Generator
export function jsonToPydantic(jsonObj: unknown, rootName = 'RootModel'): string {
  const models: string[] = [];
  const processed = new Set<string>();

  function generateModel(name: string, obj: Record<string, unknown>): string {
    const modelName = capitalize(toValidGoIdentifier(name));
    if (processed.has(modelName)) return modelName;
    processed.add(modelName);

    const fields: string[] = [];
    fields.push(`class ${modelName}(BaseModel):`);

    const entries = Object.entries(obj);
    if (entries.length === 0) {
      fields.push(`    pass`);
    }

    for (const [key, value] of entries) {
      const { ident, alias } = toValidPythonIdentifier(key);
      const type = inferType(value);
      let pyType = 'Any';

      if (type === 'string') {
        pyType = 'str';
      } else if (type === 'integer') {
        pyType = 'int';
      } else if (type === 'float') {
        pyType = 'float';
      } else if (type === 'boolean') {
        pyType = 'bool';
      } else if (type === 'null') {
        pyType = 'Optional[str] = None';
      } else if (type === 'array') {
        const arr = value as unknown[];
        if (arr.length === 0) {
          pyType = 'List[Any] = []';
        } else {
          const elem = inferType(arr[0]);
          if (elem === 'object' && arr[0] !== null) {
            const nested = `${modelName}${capitalize(toValidGoIdentifier(key))}Item`;
            generateModel(nested, arr[0] as Record<string, unknown>);
            pyType = `List[${nested}]`;
          } else if (elem === 'integer') {
            pyType = 'List[int]';
          } else if (elem === 'float') {
            pyType = 'List[float]';
          } else if (elem === 'boolean') {
            pyType = 'List[bool]';
          } else {
            pyType = 'List[str]';
          }
        }
      } else if (type === 'object' && value !== null) {
        const nested = `${modelName}${capitalize(toValidGoIdentifier(key))}`;
        generateModel(nested, value as Record<string, unknown>);
        pyType = nested;
      }

      if (alias) {
        if (type === 'null') {
          fields.push(`    ${ident}: Optional[str] = Field(default=None, alias=${JSON.stringify(alias)})`);
        } else if (type === 'array' && (value as unknown[]).length === 0) {
          fields.push(`    ${ident}: List[Any] = Field(default_factory=list, alias=${JSON.stringify(alias)})`);
        } else {
          fields.push(`    ${ident}: ${pyType} = Field(alias=${JSON.stringify(alias)})`);
        }
      } else {
        fields.push(`    ${ident}: ${pyType}`);
      }
    }

    models.push(fields.join('\n'));
    return modelName;
  }

  if (typeof jsonObj === 'object' && jsonObj !== null && !Array.isArray(jsonObj)) {
    generateModel(rootName, jsonObj as Record<string, unknown>);
  }

  return `from typing import List, Optional, Any\nfrom pydantic import BaseModel, Field\n\n` + models.join('\n\n');
}

// 5. SQL DDL Generator
export function jsonToSQL(jsonObj: unknown, tableName = 'records'): string {
  const targetObj = Array.isArray(jsonObj) ? jsonObj[0] : jsonObj;
  if (!targetObj || typeof targetObj !== 'object') {
    return `-- Error: Need a valid JSON object or array of objects`;
  }

  const lines: string[] = [];
  lines.push(`CREATE TABLE IF NOT EXISTS \`${toSnakeCase(tableName)}\` (`);
  lines.push(`  \`id\` BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,`);

  for (const [key, value] of Object.entries(targetObj as Record<string, unknown>)) {
    const colName = toSnakeCase(key).replace(/`/g, '');
    if (colName === 'id') continue;
    const type = inferType(value);
    let sqlCol = 'VARCHAR(255) NULL';

    if (type === 'integer') {
      sqlCol = 'BIGINT DEFAULT 0';
    } else if (type === 'float') {
      sqlCol = 'DECIMAL(12, 4) DEFAULT 0.0000';
    } else if (type === 'boolean') {
      sqlCol = 'TINYINT(1) DEFAULT 0';
    } else if (type === 'array' || type === 'object') {
      sqlCol = 'JSON NULL';
    } else if (type === 'string') {
      const s = value as string;
      if (s.length > 255) {
        sqlCol = 'TEXT NULL';
      } else {
        sqlCol = 'VARCHAR(255) NULL';
      }
    }

    lines.push(`  \`${colName}\` ${sqlCol},`);
  }

  lines.push(`  \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,`);
  lines.push(`  \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`);
  lines.push(`) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;`);

  return lines.join('\n');
}

export function convertJson(jsonString: string, lang: TargetLang, rootName = 'Record'): { output: string; error?: string } {
  try {
    const parsed = JSON.parse(jsonString);
    let res = '';
    switch (lang) {
      case 'typescript':
        res = jsonToTypeScript(parsed, rootName);
        break;
      case 'go':
        res = jsonToGo(parsed, rootName);
        break;
      case 'rust':
        res = jsonToRust(parsed, rootName);
        break;
      case 'pydantic':
        res = jsonToPydantic(parsed, rootName);
        break;
      case 'sql':
        res = jsonToSQL(parsed, rootName);
        break;
    }
    return { output: res };
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON format',
    };
  }
}
