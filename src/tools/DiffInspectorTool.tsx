import React, { useState, useMemo } from 'react';
import { GitCompare, ArrowLeftRight, Sparkles, Plus, Minus } from 'lucide-react';
import { computeLineDiff } from '../utils/diffHelper';

const SAMPLE_ORIGINAL = `{
  "app": "devpulse",
  "version": "1.0.0",
  "features": {
    "localFirst": true,
    "darkMode": true,
    "legacyApi": true
  },
  "maxConnections": 50,
  "timeoutSeconds": 30
}`;

const SAMPLE_MODIFIED = `{
  "app": "devpulse",
  "version": "1.1.0",
  "features": {
    "localFirst": true,
    "darkMode": true,
    "aiCopilot": true
  },
  "maxConnections": 200,
  "timeoutSeconds": 15,
  "telemetry": false
}`;

export const DiffInspectorTool: React.FC = () => {
  const [original, setOriginal] = useState(SAMPLE_ORIGINAL);
  const [modified, setModified] = useState(SAMPLE_MODIFIED);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'unified'>('unified');

  const { diffs, additions, deletions } = useMemo(() => {
    return computeLineDiff(original, modified, ignoreWhitespace);
  }, [original, modified, ignoreWhitespace]);

  const handleSwap = () => {
    const temp = original;
    setOriginal(modified);
    setModified(temp);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-cyan)' }}>
            <GitCompare size={22} />
          </div>
          <div>
            <h1 className="tool-title">Text & Code Diff Inspector</h1>
            <p className="tool-desc">
              Compare differences between two code snippets, configuration files, or text corpora in real-time.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Plus size={12} /> {additions} Additions
            </span>
            <span className="badge badge-error" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Minus size={12} /> {deletions} Deletions
            </span>
          </div>

          <button className="btn btn-secondary" onClick={handleSwap} title="Swap inputs">
            <ArrowLeftRight size={14} /> Swap
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => {
              setOriginal(SAMPLE_ORIGINAL);
              setModified(SAMPLE_MODIFIED);
            }}
          >
            <Sparkles size={14} /> Sample
          </button>
        </div>
      </div>

      {/* Mode Controls */}
      <div className="panel" style={{ padding: '10px 16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Display Mode:</span>
            <button
              className={`btn btn-secondary ${viewMode === 'unified' ? 'btn-active' : ''}`}
              style={{ fontSize: '0.78rem' }}
              onClick={() => setViewMode('unified')}
            >
              Unified Diff
            </button>
            <button
              className={`btn btn-secondary ${viewMode === 'split' ? 'btn-active' : ''}`}
              style={{ fontSize: '0.78rem' }}
              onClick={() => setViewMode('split')}
            >
              Side-by-Side Edit
            </button>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={ignoreWhitespace}
              onChange={(e) => setIgnoreWhitespace(e.target.checked)}
            />
            Ignore Whitespace Changes
          </label>
        </div>
      </div>

      {viewMode === 'split' ? (
        <div className="split-pane">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Original (Before)</span>
              <button className="btn btn-ghost" onClick={() => setOriginal('')}>Clear</button>
            </div>
            <textarea
              className="code-editor"
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              placeholder="Paste original text here..."
              spellCheck={false}
            />
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Modified (After)</span>
              <button className="btn btn-ghost" onClick={() => setModified('')}>Clear</button>
            </div>
            <textarea
              className="code-editor"
              value={modified}
              onChange={(e) => setModified(e.target.value)}
              placeholder="Paste modified text here..."
              spellCheck={false}
            />
          </div>
        </div>
      ) : (
        <div className="panel" style={{ flex: 1, minHeight: '480px' }}>
          <div className="panel-header">
            <span className="panel-title">Unified Diff View</span>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-dim)' }}>
              {diffs.length} total lines rendered
            </span>
          </div>

          <div
            style={{
              padding: '8px 0',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              overflowY: 'auto',
              flex: 1,
            }}
          >
            {diffs.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '40px' }}>
                Both inputs are completely identical!
              </div>
            ) : (
              diffs.map((line, idx) => {
                const isAdd = line.type === 'added';
                const isDel = line.type === 'removed';
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      padding: '2px 14px',
                      background: isAdd
                        ? 'rgba(16, 185, 129, 0.12)'
                        : isDel
                        ? 'rgba(244, 63, 94, 0.12)'
                        : 'transparent',
                      color: isAdd ? '#34d399' : isDel ? '#fb7185' : 'var(--text-main)',
                      borderLeft: isAdd
                        ? '3px solid #10b981'
                        : isDel
                        ? '3px solid #f43f5e'
                        : '3px solid transparent',
                    }}
                  >
                    <span
                      style={{
                        width: '40px',
                        color: 'var(--text-dim)',
                        userSelect: 'none',
                        textAlign: 'right',
                        marginRight: '12px',
                        fontSize: '0.75rem',
                      }}
                    >
                      {isDel ? line.leftLineNumber : isAdd ? line.rightLineNumber : line.rightLineNumber}
                    </span>
                    <span
                      style={{
                        width: '20px',
                        userSelect: 'none',
                        color: isAdd ? '#10b981' : isDel ? '#f43f5e' : 'var(--text-dim)',
                        fontWeight: 600,
                      }}
                    >
                      {isAdd ? '+' : isDel ? '-' : ' '}
                    </span>
                    <span style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                      {line.content || ' '}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
