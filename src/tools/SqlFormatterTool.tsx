import React, { useState } from 'react';
import { Database, Copy, Check, Sparkles, RefreshCw, Minimize2 } from 'lucide-react';
import { formatSql, minifySql } from '../utils/sqlFormatter';

const SAMPLE_SQL = `select u.id, u.username, u.email, count(o.id) as total_orders, sum(o.amount) as total_spent from users u left join orders o on u.id = o.user_id where u.status = 'active' and u.created_at >= '2026-01-01' group by u.id, u.username, u.email having count(o.id) > 5 order by total_spent desc limit 50;`;

export const SqlFormatterTool: React.FC = () => {
  const [inputSql, setInputSql] = useState(SAMPLE_SQL);
  const [isMinified, setIsMinified] = useState(false);
  const [uppercaseKeywords, setUppercaseKeywords] = useState(true);
  const [indentSpaces, setIndentSpaces] = useState(2);
  const [copied, setCopied] = useState(false);

  const outputSql = React.useMemo(() => {
    if (isMinified) {
      return minifySql(inputSql);
    }
    return formatSql(inputSql, { uppercaseKeywords, indentSpaces });
  }, [inputSql, uppercaseKeywords, indentSpaces, isMinified]);

  const handleMinify = () => {
    setIsMinified(true);
  };

  const handleCopy = () => {
    if (!outputSql) return;
    navigator.clipboard.writeText(outputSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-amber)' }}>
            <Database size={22} />
          </div>
          <div>
            <h1 className="tool-title">SQL Formatter & Minifier</h1>
            <p className="tool-desc">
              Beautify complex SQL queries, auto-capitalize keywords, and minify for inline string embedding.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button className="btn btn-secondary" onClick={handleMinify} title="Minify into a single line">
            <Minimize2 size={14} /> Minify
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setIsMinified(false)}
          >
            <RefreshCw size={14} /> Re-Format
          </button>
          <button className="btn btn-primary" onClick={handleCopy} disabled={!outputSql}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy SQL'}</span>
          </button>
        </div>
      </div>

      {/* Settings Bar */}
      <div className="panel" style={{ padding: '10px 18px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={uppercaseKeywords}
              onChange={(e) => setUppercaseKeywords(e.target.checked)}
            />
            Uppercase Keywords (e.g. SELECT, WHERE)
          </label>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Indent:</span>
            {[2, 4].map((spaces) => (
              <button
                key={spaces}
                className={`btn btn-secondary ${indentSpaces === spaces ? 'btn-active' : ''}`}
                style={{ fontSize: '0.75rem', padding: '2px 8px' }}
                onClick={() => setIndentSpaces(spaces)}
              >
                {spaces} spaces
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="split-pane">
        {/* Left: Input Pane */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Raw SQL Query</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-ghost" onClick={() => setInputSql(SAMPLE_SQL)}>
                <Sparkles size={13} /> Sample
              </button>
              <button className="btn btn-ghost" onClick={() => setInputSql('')}>
                Clear
              </button>
            </div>
          </div>
          <textarea
            className="code-editor"
            value={inputSql}
            onChange={(e) => setInputSql(e.target.value)}
            placeholder="Type or paste messy SQL statement here..."
            spellCheck={false}
          />
        </div>

        {/* Right: Formatted Output */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title" style={{ color: 'var(--accent-amber)' }}>
              Formatted SQL
            </span>
          </div>
          <textarea
            className="code-editor"
            readOnly
            value={outputSql}
            placeholder="Formatted SQL output will appear here..."
            spellCheck={false}
            style={{ color: '#fcd34d' }}
          />
        </div>
      </div>
    </div>
  );
};
