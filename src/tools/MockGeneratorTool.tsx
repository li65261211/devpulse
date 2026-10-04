import React, { useState, useMemo } from 'react';
import { Database, Copy, Check, Download, RefreshCw } from 'lucide-react';
import { generateMockRecords, exportToSqlInsert } from '../utils/mockGenerator';
import type { MockTemplate } from '../utils/mockGenerator';

export const MockGeneratorTool: React.FC = () => {
  const [template, setTemplate] = useState<MockTemplate>('users');
  const [count, setCount] = useState<number>(10);
  const [format, setFormat] = useState<'json' | 'sql'>('json');
  const [tableName, setTableName] = useState('users');
  const [records, setRecords] = useState<Record<string, unknown>[]>(() => generateMockRecords('users', 10));
  const [copied, setCopied] = useState(false);

  const handleTemplateChange = (newTemplate: MockTemplate) => {
    setTemplate(newTemplate);
    setTableName(newTemplate.toLowerCase());
    setRecords(generateMockRecords(newTemplate, count));
  };

  const handleCountChange = (newCount: number) => {
    setCount(newCount);
    setRecords(generateMockRecords(template, newCount));
  };

  const handleRegenerate = () => {
    setRecords(generateMockRecords(template, count));
  };

  const outputContent = useMemo(() => {
    if (format === 'json') {
      return JSON.stringify(records, null, 2);
    }
    return exportToSqlInsert(tableName || 'records', records);
  }, [records, format, tableName]);

  const handleCopy = () => {
    navigator.clipboard.writeText(outputContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : 'sql';
    const blob = new Blob([outputContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mock_${template}_${count}.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-cyan)' }}>
            <Database size={22} />
          </div>
          <div>
            <h1 className="tool-title">Mock Data Synthesizer</h1>
            <p className="tool-desc">
              Generate structured, realistic datasets (Users, Products, Orders, HTTP Logs) and export directly as JSON or SQL INSERT statements.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-secondary" onClick={handleRegenerate}>
            <RefreshCw size={14} /> Regenerate
          </button>
          <button className="btn btn-secondary" onClick={handleDownload}>
            <Download size={14} /> Export File
          </button>
          <button className="btn btn-primary" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Data'}</span>
          </button>
        </div>
      </div>

      {/* Control Toolbar */}
      <div className="panel" style={{ padding: '14px 20px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
          {/* Template Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Template:</span>
            {(['users', 'products', 'transactions', 'serverLogs'] as const).map((t) => (
              <button
                key={t}
                className={`btn btn-secondary ${template === t ? 'btn-active' : ''}`}
                style={{ fontSize: '0.78rem' }}
                onClick={() => handleTemplateChange(t)}
              >
                {t === 'serverLogs' ? 'Server Logs' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          {/* Count Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Records:</span>
            {[5, 10, 25, 50, 100].map((c) => (
              <button
                key={c}
                className={`btn btn-secondary ${count === c ? 'btn-active' : ''}`}
                style={{ fontSize: '0.78rem', padding: '4px 10px' }}
                onClick={() => handleCountChange(c)}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Export Format */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Format:</span>
            <button
              className={`btn btn-secondary ${format === 'json' ? 'btn-active' : ''}`}
              style={{ fontSize: '0.78rem' }}
              onClick={() => setFormat('json')}
            >
              JSON
            </button>
            <button
              className={`btn btn-secondary ${format === 'sql' ? 'btn-active' : ''}`}
              style={{ fontSize: '0.78rem' }}
              onClick={() => setFormat('sql')}
            >
              SQL Insert
            </button>
            {format === 'sql' && (
              <input
                type="text"
                className="input-text"
                placeholder="Table name"
                style={{ width: '110px', padding: '3px 8px', fontSize: '0.78rem' }}
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
              />
            )}
          </div>
        </div>
      </div>

      {/* Code Editor Output Display */}
      <div className="panel" style={{ flex: 1, minHeight: '400px' }}>
        <div className="panel-header">
          <span className="panel-title">
            Output Preview ({records.length} records generated)
          </span>
          <span className="badge badge-success">Valid {format.toUpperCase()}</span>
        </div>
        <textarea
          className="code-editor"
          readOnly
          value={outputContent}
          style={{ color: format === 'json' ? '#38bdf8' : '#34d399' }}
          spellCheck={false}
        />
      </div>
    </div>
  );
};
