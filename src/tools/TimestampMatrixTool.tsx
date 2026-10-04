import React, { useState, useEffect, useMemo } from 'react';
import { Clock, Copy, Check, Play, Pause, Globe2 } from 'lucide-react';
import {
  parseTimestampInput,
  getRelativeTimeString,
  getTimezoneMatrix,
} from '../utils/timestampHelper';

export const TimestampMatrixTool: React.FC = () => {
  const [currentMs, setCurrentMs] = useState(() => Date.now());
  const [isLive, setIsLive] = useState(true);
  const [inputVal, setInputVal] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live timer tick
  useEffect(() => {
    if (!isLive) return;
    const interval = setInterval(() => {
      setCurrentMs(Date.now());
    }, 1000);
    return () => clearInterval(interval);
  }, [isLive]);

  const targetDate = useMemo(() => {
    return parseTimestampInput(inputVal) || new Date(currentMs);
  }, [inputVal, currentMs]);

  const tzMatrix = useMemo(() => {
    return getTimezoneMatrix(targetDate);
  }, [targetDate]);

  const copyVal = (val: string, keyName: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const currentSec = Math.floor(currentMs / 1000);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px', overflowY: 'auto' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-emerald)' }}>
            <Clock size={22} />
          </div>
          <div>
            <h1 className="tool-title">Timestamp & Timezone Matrix</h1>
            <p className="tool-desc">
              High-precision epoch timestamps, bi-directional unit conversions, and global world timezone table.
            </p>
          </div>
        </div>

        <button
          className={`btn btn-secondary ${isLive ? 'btn-active' : ''}`}
          onClick={() => setIsLive(!isLive)}
        >
          {isLive ? <Pause size={14} /> : <Play size={14} />}
          <span>{isLive ? 'Pause Live Clock' : 'Resume Clock'}</span>
        </button>
      </div>

      {/* Live Clocks Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div className="panel" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              CURRENT UNIX TIMESTAMP (SECONDS)
            </span>
            <button className="btn btn-ghost" onClick={() => copyVal(String(currentSec), 'sec')}>
              {copiedKey === 'sec' ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
          <div style={{ fontSize: '1.6rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-emerald)' }}>
            {currentSec}
          </div>
        </div>

        <div className="panel" style={{ padding: '16px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              CURRENT TIMESTAMP (MILLISECONDS)
            </span>
            <button className="btn btn-ghost" onClick={() => copyVal(String(currentMs), 'ms')}>
              {copiedKey === 'ms' ? <Check size={13} /> : <Copy size={13} />}
            </button>
          </div>
          <div style={{ fontSize: '1.6rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-cyan)' }}>
            {currentMs}
          </div>
        </div>
      </div>

      {/* Converter Input & Overview */}
      <div className="panel" style={{ padding: '20px' }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '12px' }}>
          TIMESTAMP / ISO DATE CONVERTER
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
          <input
            type="text"
            className="input-text"
            style={{ flex: 1, fontSize: '1.05rem', fontFamily: 'var(--font-mono)' }}
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            placeholder="Enter unix timestamp (e.g. 1770000000) or date string (e.g. 2026-10-04)..."
          />
          <button className="btn btn-secondary" onClick={() => setInputVal(String(Math.floor(Date.now() / 1000)))}>
            Now (Sec)
          </button>
          <button className="btn btn-secondary" onClick={() => setInputVal(String(Date.now()))}>
            Now (Ms)
          </button>
        </div>

        {/* Calculated Details Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', background: 'var(--bg-app)', padding: '14px', borderRadius: 'var(--radius-md)' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Relative</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-main)', fontWeight: 600, marginTop: '4px' }}>
              {getRelativeTimeString(targetDate)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>ISO 8601</div>
            <div style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)', marginTop: '4px' }}>
              {targetDate.toISOString()}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>UTC String</div>
            <div style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', marginTop: '4px' }}>
              {targetDate.toUTCString()}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-dim)', textTransform: 'uppercase' }}>Local String</div>
            <div style={{ fontSize: '0.82rem', fontFamily: 'var(--font-mono)', color: 'var(--text-main)', marginTop: '4px' }}>
              {targetDate.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* World Timezone Matrix */}
      <div className="panel" style={{ flex: 1 }}>
        <div className="panel-header">
          <span className="panel-title">
            <Globe2 size={15} /> Global Timezone Matrix
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ background: 'rgba(255, 255, 255, 0.02)', borderBottom: '1px solid var(--border-subtle)', textAlign: 'left' }}>
                <th style={{ padding: '10px 16px', color: 'var(--text-dim)', fontWeight: 600 }}>Region / Timezone</th>
                <th style={{ padding: '10px 16px', color: 'var(--text-dim)', fontWeight: 600 }}>Formatted Time</th>
                <th style={{ padding: '10px 16px', color: 'var(--text-dim)', fontWeight: 600 }}>UTC Offset</th>
                <th style={{ padding: '10px 16px', width: '50px' }}></th>
              </tr>
            </thead>
            <tbody>
              {tzMatrix.map((item, idx) => (
                <tr
                  key={idx}
                  style={{
                    borderBottom: '1px solid var(--border-subtle)',
                    transition: 'background 0.15s',
                  }}
                >
                  <td style={{ padding: '10px 16px', fontWeight: 500, color: 'var(--text-main)' }}>
                    {item.label}
                  </td>
                  <td style={{ padding: '10px 16px', fontFamily: 'var(--font-mono)', color: 'var(--accent-cyan)' }}>
                    {item.formatted}
                  </td>
                  <td style={{ padding: '10px 16px', color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                    {item.offset}
                  </td>
                  <td style={{ padding: '10px 16px' }}>
                    <button
                      className="btn btn-ghost"
                      onClick={() => copyVal(item.formatted, item.tz)}
                      title="Copy formatted time"
                    >
                      {copiedKey === item.tz ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
