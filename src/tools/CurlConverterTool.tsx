import React, { useState, useMemo } from 'react';
import { Terminal, Copy, Check, Sparkles } from 'lucide-react';
import { parseCurl, toFetch, toAxios, toPythonRequests, toGolang } from '../utils/curlConverter';

const SAMPLE_CURL = `curl 'https://api.devpulse.io/v1/workspaces/deploy' \\
  -X POST \\
  -H 'Content-Type: application/json' \\
  -H 'Authorization: Bearer sk-antigravity-secret-key-992' \\
  -H 'User-Agent: DevPulse-Client/1.0' \\
  --data-raw '{"projectName":"edge-worker","region":"us-east-1","replicas":3,"env":{"NODE_ENV":"production"}}'`;

export const CurlConverterTool: React.FC = () => {
  const [curlInput, setCurlInput] = useState(SAMPLE_CURL);
  const [targetLang, setTargetLang] = useState<'fetch' | 'axios' | 'python' | 'go'>('fetch');
  const [copied, setCopied] = useState(false);

  const generatedCode = useMemo(() => {
    if (!curlInput.trim()) return '';
    const parsed = parseCurl(curlInput);
    switch (targetLang) {
      case 'fetch':
        return toFetch(parsed);
      case 'axios':
        return toAxios(parsed);
      case 'python':
        return toPythonRequests(parsed);
      case 'go':
        return toGolang(parsed);
    }
  }, [curlInput, targetLang]);

  const handleCopy = () => {
    if (!generatedCode) return;
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-purple)' }}>
            <Terminal size={22} />
          </div>
          <div>
            <h1 className="tool-title">cURL Command to Code</h1>
            <p className="tool-desc">
              Convert raw cURL requests directly into idiomatic JavaScript (fetch / Axios), Python (requests), and Go code.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {(['fetch', 'axios', 'python', 'go'] as const).map((lang) => (
            <button
              key={lang}
              className={`btn btn-secondary ${targetLang === lang ? 'btn-active' : ''}`}
              onClick={() => setTargetLang(lang)}
              style={{ textTransform: 'capitalize' }}
            >
              {lang === 'fetch'
                ? 'JS fetch'
                : lang === 'axios'
                ? 'JS Axios'
                : lang === 'python'
                ? 'Python Requests'
                : 'Golang'}
            </button>
          ))}
          <button className="btn btn-primary" onClick={handleCopy} disabled={!generatedCode}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>
        </div>
      </div>

      <div className="split-pane">
        {/* Left: Input Pane */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Raw cURL Command</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-ghost" onClick={() => setCurlInput(SAMPLE_CURL)}>
                <Sparkles size={13} /> Sample
              </button>
              <button className="btn btn-ghost" onClick={() => setCurlInput('')}>
                Clear
              </button>
            </div>
          </div>
          <textarea
            className="code-editor"
            value={curlInput}
            onChange={(e) => setCurlInput(e.target.value)}
            placeholder="Paste your cURL command here (e.g. copied from browser Network tab 'Copy as cURL')..."
            spellCheck={false}
          />
        </div>

        {/* Right: Generated Code Pane */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title" style={{ color: 'var(--accent-cyan)' }}>
              Generated {targetLang.toUpperCase()} Code
            </span>
          </div>
          <textarea
            className="code-editor"
            readOnly
            value={generatedCode}
            placeholder="Generated code snippet will appear here..."
            spellCheck={false}
            style={{ color: '#38bdf8' }}
          />
        </div>
      </div>
    </div>
  );
};
