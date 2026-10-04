import React, { useState } from 'react';
import { Copy, Check, Code2, ArrowRightLeft, Sparkles, RefreshCw } from 'lucide-react';
import { convertJson } from '../utils/typeConverter';

const SAMPLE_JSON = JSON.stringify(
  {
    userId: 10482,
    username: "alex_dev",
    email: "alex@devpulse.io",
    isEnterprise: true,
    billingTier: "team",
    quotaRemaining: 84.5,
    meta: {
      tags: ["developer", "beta-tester"],
      preferredRegion: "us-west-1",
      lastLoginIp: "192.168.1.100"
    },
    projects: [
      { id: "proj_991", name: "Edge API Gateway", starCount: 142 }
    ]
  },
  null,
  2
);

export const TypeConverterTool: React.FC = () => {
  const [inputJson, setInputJson] = useState(SAMPLE_JSON);
  const [targetLang, setTargetLang] = useState<'typescript' | 'go' | 'rust' | 'pydantic' | 'sql'>('typescript');
  const [rootName, setRootName] = useState('UserProfile');
  const [formatError, setFormatError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const { outputCode, conversionError } = React.useMemo(() => {
    if (!inputJson.trim()) {
      return { outputCode: '', conversionError: null };
    }
    const res = convertJson(inputJson, targetLang, rootName || 'RootModel');
    return {
      outputCode: res.output || '',
      conversionError: res.error || null,
    };
  }, [inputJson, targetLang, rootName]);

  const errorMsg = formatError || conversionError;

  const handleCopy = () => {
    if (!outputCode) return;
    navigator.clipboard.writeText(outputCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFormatJson = () => {
    try {
      const parsed = JSON.parse(inputJson);
      setInputJson(JSON.stringify(parsed, null, 2));
      setFormatError(null);
    } catch (e) {
      setFormatError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  const handleMinifyJson = () => {
    try {
      const parsed = JSON.parse(inputJson);
      setInputJson(JSON.stringify(parsed));
      setFormatError(null);
    } catch (e) {
      setFormatError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper">
            <Code2 size={22} />
          </div>
          <div>
            <h1 className="tool-title">Type & Contract Converter</h1>
            <p className="tool-desc">
              Convert raw JSON into strongly-typed models (TypeScript, Go Struct, Rust Struct, Pydantic v2, SQL Schema).
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Target:</span>
          {(['typescript', 'go', 'rust', 'pydantic', 'sql'] as const).map((lang) => (
            <button
              key={lang}
              className={`btn btn-secondary ${targetLang === lang ? 'btn-active' : ''}`}
              onClick={() => setTargetLang(lang)}
              style={{ textTransform: 'capitalize' }}
            >
              {lang === 'typescript' ? 'TypeScript' : lang === 'go' ? 'Go Struct' : lang === 'rust' ? 'Rust' : lang === 'pydantic' ? 'Pydantic' : 'SQL DDL'}
            </button>
          ))}
        </div>
      </div>

      <div className="split-pane">
        {/* Left: Input Pane */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              <ArrowRightLeft size={14} /> Source JSON
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-ghost" onClick={() => setInputJson(SAMPLE_JSON)} title="Reset to Sample">
                <Sparkles size={13} /> Sample
              </button>
              <button className="btn btn-ghost" onClick={handleFormatJson} title="Beautify JSON">
                <RefreshCw size={13} /> Format
              </button>
              <button className="btn btn-ghost" onClick={handleMinifyJson} title="Minify JSON">
                Minify
              </button>
            </div>
          </div>
          <textarea
            className="code-editor"
            value={inputJson}
            onChange={(e) => setInputJson(e.target.value)}
            placeholder="Paste your JSON object or array here..."
            spellCheck={false}
          />
          {errorMsg && (
            <div style={{ padding: '8px 16px', background: 'rgba(244, 63, 94, 0.12)', color: 'var(--accent-rose)', fontSize: '0.8rem', borderTop: '1px solid rgba(244, 63, 94, 0.3)' }}>
              Syntax Error: {errorMsg}
            </div>
          )}
        </div>

        {/* Right: Output Pane */}
        <div className="panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="panel-title">Generated Contract</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Root:</span>
                <input
                  type="text"
                  value={rootName}
                  onChange={(e) => setRootName(e.target.value)}
                  className="input-text"
                  style={{ padding: '2px 8px', fontSize: '0.78rem', width: '130px' }}
                  placeholder="RootModel"
                />
              </div>
            </div>

            <button className="btn btn-primary" onClick={handleCopy} disabled={!outputCode}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied!' : 'Copy Code'}</span>
            </button>
          </div>
          <textarea
            className="code-editor"
            readOnly
            value={outputCode}
            placeholder="Generated code definitions will appear here..."
            spellCheck={false}
            style={{ color: '#38bdf8' }}
          />
        </div>
      </div>
    </div>
  );
};
