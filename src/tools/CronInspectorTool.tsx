import React, { useState, useMemo } from 'react';
import { Clock, Calendar, Check, Copy, AlertCircle } from 'lucide-react';
import { parseCronExpression, COMMON_CRON_PRESETS } from '../utils/cron';

export const CronInspectorTool: React.FC = () => {
  const [cronInput, setCronInput] = useState('*/15 * * * *');
  const [copied, setCopied] = useState(false);

  const cronInfo = useMemo(() => {
    return parseCronExpression(cronInput, 10);
  }, [cronInput]);

  const handleCopy = () => {
    navigator.clipboard.writeText(cronInput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const parts = cronInput.trim().split(/\s+/);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-emerald)' }}>
            <Clock size={22} />
          </div>
          <div>
            <h1 className="tool-title">Cron Timeline Inspector</h1>
            <p className="tool-desc">
              Understand standard 5-part cron expressions in plain English and preview the next 10 trigger timestamps.
            </p>
          </div>
        </div>

        <button className="btn btn-secondary" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy Cron'}</span>
        </button>
      </div>

      {/* Main Cron Input & Preset Selector */}
      <div className="panel" style={{ padding: '20px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
          <input
            type="text"
            className="input-text"
            style={{ fontSize: '1.25rem', fontFamily: 'var(--font-mono)', letterSpacing: '0.1em', width: '280px', textAlign: 'center' }}
            value={cronInput}
            onChange={(e) => setCronInput(e.target.value)}
            placeholder="* * * * *"
          />

          <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {COMMON_CRON_PRESETS.map((preset) => (
              <button
                key={preset.label}
                className={`btn btn-secondary ${cronInput === preset.expr ? 'btn-active' : ''}`}
                style={{ fontSize: '0.78rem' }}
                onClick={() => setCronInput(preset.expr)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* 5-Field Legend Breakdown */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px', background: 'var(--bg-app)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
          {[
            { label: 'Minute', val: parts[0] || '-', range: '0-59' },
            { label: 'Hour', val: parts[1] || '-', range: '0-23' },
            { label: 'Day of Month', val: parts[2] || '-', range: '1-31' },
            { label: 'Month', val: parts[3] || '-', range: '1-12' },
            { label: 'Day of Week', val: parts[4] || '-', range: '0-6 (Sun-Sat)' },
          ].map((col, idx) => (
            <div key={idx} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>{col.label}</div>
              <div style={{ fontSize: '1.1rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', fontWeight: 600, margin: '3px 0' }}>
                {col.val}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-dim)' }}>{col.range}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Results Layout */}
      <div className="split-pane">
        {/* Left: Natural Language Explanation */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">Human-Readable Meaning</span>
          </div>
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {cronInfo.isValid ? (
              <div style={{ padding: '20px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)', borderRadius: 'var(--radius-md)' }}>
                <span style={{ fontSize: '0.76rem', color: 'var(--accent-emerald)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Execution Schedule
                </span>
                <div style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-main)', marginTop: '8px' }}>
                  “{cronInfo.explanation}”
                </div>
              </div>
            ) : (
              <div style={{ padding: '16px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.25)', borderRadius: 'var(--radius-md)', color: 'var(--accent-rose)', display: 'flex', gap: '8px' }}>
                <AlertCircle size={18} />
                <span>{cronInfo.error}</span>
              </div>
            )}

            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.7' }}>
              <h4 style={{ color: 'var(--text-main)', marginBottom: '8px', fontSize: '0.9rem' }}>Syntax Reference:</h4>
              <ul style={{ paddingLeft: '20px' }}>
                <li><code>*</code> matches any value</li>
                <li><code>,</code> lists individual values (e.g. <code>1,3,5</code>)</li>
                <li><code>-</code> specifies a range (e.g. <code>1-5</code> for Mon-Fri)</li>
                <li><code>/</code> specifies step values (e.g. <code>*/10</code> for every 10)</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Next 10 Executions Timeline */}
        <div className="panel">
          <div className="panel-header">
            <span className="panel-title">
              <Calendar size={14} /> Upcoming 10 Executions (Local Time)
            </span>
          </div>
          <div style={{ padding: '16px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {cronInfo.nextDates.length === 0 ? (
              <div style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '40px 0' }}>
                No future dates calculated.
              </div>
            ) : (
              cronInfo.nextDates.map((dateStr, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'var(--bg-elevated)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'rgba(6, 182, 212, 0.15)',
                        color: 'var(--accent-cyan)',
                        fontSize: '0.75rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 600,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.88rem', color: 'var(--text-main)' }}>
                      {dateStr}
                    </span>
                  </div>
                  <span className="badge badge-info">Queued</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
