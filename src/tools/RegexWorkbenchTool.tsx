import React, { useState, useMemo } from 'react';
import { Regex, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

interface MatchItem {
  index: number;
  match: string;
  groups: string[];
}

const PRESETS = [
  { name: 'Email Address', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$', flags: 'g', text: 'Contact us at support@devpulse.io or hello.world@domain.org' },
  { name: 'IPv4 Address', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: 'g', text: 'Server IP: 192.168.1.1, Gateway: 10.0.0.254, Public: 8.8.8.8' },
  { name: 'URL / HTTPS Link', pattern: 'https?:\\/\\/(?:www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b(?:[-a-zA-Z0-9()@:%_\\+.~#?&\\/=]*)', flags: 'gi', text: 'Check https://github.com/developer/devpulse or http://localhost:5173 for details.' },
  { name: 'ISO Date Format (YYYY-MM-DD)', pattern: '\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b', flags: 'g', text: 'Sprint release on 2026-10-02 and deadline is 2026-12-31.' },
  { name: 'UUID v4', pattern: '[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}', flags: 'gi', text: 'Assigned request id: c9bf9e57-1685-4c89-bafb-ff5af830be8a' }
];

export const RegexWorkbenchTool: React.FC = () => {
  const [pattern, setPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
  const [flags, setFlags] = useState('gi');
  const [testText, setTestText] = useState('Contact team at support@devpulse.io or admin@sub.example.com. Invalid: not-an-email.');

  const { matches, error } = useMemo(() => {
    if (!pattern) return { matches: [], error: null };
    try {
      const reg = new RegExp(pattern, flags);
      const results: MatchItem[] = [];

      if (!flags.includes('g')) {
        const m = reg.exec(testText);
        if (m) {
          results.push({
            index: m.index,
            match: m[0],
            groups: m.slice(1),
          });
        }
      } else {
        let m: RegExpExecArray | null;
        let limit = 0;
        while ((m = reg.exec(testText)) !== null && limit < 500) {
          limit++;
          results.push({
            index: m.index,
            match: m[0],
            groups: m.slice(1),
          });
          if (m.index === reg.lastIndex) {
            reg.lastIndex++; // Prevent zero-length regex infinite loops
          }
        }
      }

      return { matches: results, error: null };
    } catch (e) {
      return { matches: [], error: e instanceof Error ? e.message : 'Invalid Regular Expression' };
    }
  }, [pattern, flags, testText]);

  const loadPreset = (preset: typeof PRESETS[0]) => {
    setPattern(preset.pattern);
    setFlags(preset.flags);
    setTestText(preset.text);
  };

  const toggleFlag = (flagChar: string) => {
    if (flags.includes(flagChar)) {
      setFlags(flags.replace(flagChar, ''));
    } else {
      setFlags(flags + flagChar);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-cyan)' }}>
            <Regex size={22} />
          </div>
          <div>
            <h1 className="tool-title">Regex Workbench</h1>
            <p className="tool-desc">
              Real-time regex debugger with capture group extraction, flags selector, and common enterprise presets.
            </p>
          </div>
        </div>

        {/* Quick Presets */}
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginRight: 4 }}>Presets:</span>
          {PRESETS.map((p) => (
            <button
              key={p.name}
              className="btn btn-secondary"
              style={{ fontSize: '0.75rem', padding: '3px 8px' }}
              onClick={() => loadPreset(p)}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Regex Input Bar */}
      <div className="panel" style={{ padding: '12px 16px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.1rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>/</span>
          <input
            type="text"
            className="input-text"
            style={{ flex: 1, fontSize: '0.98rem' }}
            placeholder="Regular expression pattern..."
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
          />
          <span style={{ fontSize: '1.1rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>/</span>

          {/* Flags Toggles */}
          <div style={{ display: 'flex', gap: '4px' }}>
            {(['g', 'i', 'm', 's'] as const).map((fl) => (
              <button
                key={fl}
                className={`btn btn-secondary ${flags.includes(fl) ? 'btn-active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.8rem', fontFamily: 'var(--font-mono)' }}
                onClick={() => toggleFlag(fl)}
                title={`Flag: ${fl === 'g' ? 'Global' : fl === 'i' ? 'Case Insensitive' : fl === 'm' ? 'Multiline' : 'DotAll'}`}
              >
                {fl}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '12px' }}>
            {error ? (
              <span className="badge badge-error" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <AlertCircle size={12} /> {error}
              </span>
            ) : (
              <span className="badge badge-success" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={12} /> {matches.length} Matches Found
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="split-pane">
        {/* Left: Test String */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Test Corpus (String)</span>
            <button className="btn btn-ghost" onClick={() => setTestText('')}>
              Clear
            </button>
          </div>
          <textarea
            className="code-editor"
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            placeholder="Type or paste sample test string here..."
            spellCheck={false}
          />
        </div>

        {/* Right: Matches & Groups */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              <Sparkles size={14} /> Match Results & Capture Groups ({matches.length})
            </span>
          </div>

          <div style={{ padding: '14px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {matches.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '40px 0', fontSize: '0.88rem' }}>
                No matches found in the test string.
              </div>
            ) : (
              matches.map((m, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    padding: '10px 14px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                      Match #{idx + 1}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>
                      index: {m.index}..{m.index + m.match.length}
                    </span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: 'var(--text-main)', background: 'var(--bg-app)', padding: '6px 10px', borderRadius: '4px' }}>
                    {m.match}
                  </div>

                  {m.groups.length > 0 && (
                    <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {m.groups.map((grp, gIdx) => (
                        <span
                          key={gIdx}
                          style={{
                            fontSize: '0.72rem',
                            padding: '2px 8px',
                            background: 'rgba(139, 92, 246, 0.15)',
                            color: '#c084fc',
                            border: '1px solid rgba(139, 92, 246, 0.3)',
                            borderRadius: '4px',
                            fontFamily: 'var(--font-mono)',
                          }}
                        >
                          Group {gIdx + 1}: "{grp}"
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
