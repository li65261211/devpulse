import React, { useState, useEffect } from 'react';
import { KeyRound, ShieldAlert, ShieldCheck, Check, Copy, Sparkles } from 'lucide-react';
import { parseJwt, verifyJwtHs256 } from '../utils/jwt';
import type { JwtParsed } from '../utils/jwt';

// Sample JWT with exp and iat
const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.' +
  'eyJzdWIiOiJ1c3JfMTI4OTgiLCJuYW1lIjoiQWxleCBEZXZlbG9wZXIiLCJyb2xlIjoiYWRtaW4iLCJlbWFpbCI6ImFsZXhAZGV2cHVsc2UuaW8iLCJpYXQiOjE3MDQxNTM2MDAsImV4cCI6MjA4NzY1NDQwMH0.' +
  'X5G72-q2pD9UfgY_hW5c7g4U0bH56H2f7c0_p41k23c';

export const JwtStudioTool: React.FC = () => {
  const [tokenInput, setTokenInput] = useState(SAMPLE_JWT);
  const [secretKey, setSecretKey] = useState('super-secret-key-123');
  const [parsed, setParsed] = useState<JwtParsed>(() => parseJwt(SAMPLE_JWT));
  const [isSigValid, setIsSigValid] = useState<boolean | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  useEffect(() => {
    const res = parseJwt(tokenInput);
    setParsed(res);
    setIsSigValid(null);
  }, [tokenInput]);

  const handleVerify = async () => {
    if (!tokenInput.trim() || !secretKey) return;
    setIsVerifying(true);
    try {
      const valid = await verifyJwtHs256(tokenInput, secretKey);
      setIsSigValid(valid);
    } catch {
      setIsSigValid(false);
    } finally {
      setIsVerifying(false);
    }
  };

  const copyText = (text: string, secName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(secName);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-purple)' }}>
            <KeyRound size={22} />
          </div>
          <div>
            <h1 className="tool-title">JWT Studio & Inspector</h1>
            <p className="tool-desc">
              Decode JSON Web Tokens, inspect claims, calculate expiration status, and verify signatures locally.
            </p>
          </div>
        </div>

        <button className="btn btn-secondary" onClick={() => setTokenInput(SAMPLE_JWT)}>
          <Sparkles size={14} /> Load Sample Token
        </button>
      </div>

      <div className="split-pane">
        {/* Left: Input & Verification */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="panel" style={{ flex: 1 }}>
            <div className="panel-header">
              <span className="panel-title">Encoded Token (Raw JWT)</span>
              <button className="btn btn-ghost" onClick={() => setTokenInput('')}>
                Clear
              </button>
            </div>
            <textarea
              className="code-editor"
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Paste eyJhbGciOiJIUzI1Ni... here"
              spellCheck={false}
              style={{ wordBreak: 'break-all', fontSize: '0.85rem' }}
            />
          </div>

          <div className="panel" style={{ padding: '16px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px' }}>
              SIGNATURE VERIFICATION (HS256)
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                className="input-text"
                placeholder="Enter secret key..."
                style={{ flex: 1 }}
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
              />
              <button className="btn btn-primary" onClick={handleVerify} disabled={isVerifying || !parsed.isValidStructure}>
                {isVerifying ? 'Verifying...' : 'Verify Signature'}
              </button>
            </div>
            {isSigValid !== null && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '0.85rem',
                  background: isSigValid ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)',
                  color: isSigValid ? 'var(--accent-emerald)' : 'var(--accent-rose)',
                  border: `1px solid ${isSigValid ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
                }}
              >
                {isSigValid ? <ShieldCheck size={16} /> : <ShieldAlert size={16} />}
                <span>{isSigValid ? 'Signature Verified! Secret matches.' : 'Invalid Signature! Secret did not match.'}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Decoded Payload & Info */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' }}>
          {/* Header Panel */}
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title" style={{ color: '#f43f5e' }}>
                HEADER: ALGORITHM & TOKEN TYPE
              </span>
              <button
                className="btn btn-ghost"
                onClick={() => copyText(JSON.stringify(parsed.header, null, 2), 'header')}
                disabled={!parsed.header}
              >
                {copiedSection === 'header' ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>
            <pre style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', color: '#fda4af' }}>
              {parsed.header ? JSON.stringify(parsed.header, null, 2) : '// No valid header'}
            </pre>
          </div>

          {/* Payload Panel */}
          <div className="panel" style={{ flex: 1 }}>
            <div className="panel-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="panel-title" style={{ color: 'var(--accent-purple)' }}>
                  PAYLOAD: DATA CLAIMS
                </span>
                {parsed.remainingTime && (
                  <span className={`badge ${parsed.isExpired ? 'badge-error' : 'badge-success'}`}>
                    {parsed.remainingTime}
                  </span>
                )}
              </div>
              <button
                className="btn btn-ghost"
                onClick={() => copyText(JSON.stringify(parsed.payload, null, 2), 'payload')}
                disabled={!parsed.payload}
              >
                {copiedSection === 'payload' ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>

            {parsed.expiresAt && (
              <div style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', gap: '16px' }}>
                {parsed.issuedAt && <span>Issued At: <b>{parsed.issuedAt}</b></span>}
                <span>Expires At: <b>{parsed.expiresAt}</b></span>
              </div>
            )}

            <pre style={{ padding: '14px 16px', fontFamily: 'var(--font-mono)', fontSize: '0.86rem', color: '#c084fc', flex: 1, overflowY: 'auto' }}>
              {parsed.payload ? JSON.stringify(parsed.payload, null, 2) : '// No valid payload'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
