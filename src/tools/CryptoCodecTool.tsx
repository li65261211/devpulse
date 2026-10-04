import React, { useState, useEffect, useMemo } from 'react';
import { Binary, Copy, Check, RefreshCw, Key } from 'lucide-react';
import {
  encodeBase64,
  decodeBase64,
  encodeUrl,
  decodeUrl,
  hashString,
  simpleMd5,
  generateUuidV4,
  generateRandomSecret,
} from '../utils/crypto';

export const CryptoCodecTool: React.FC = () => {
  const [inputText, setInputText] = useState('Hello DevPulse 🚀 • 开发者通用工具箱');
  const [mode, setMode] = useState<'base64' | 'url' | 'hashes' | 'generator'>('base64');

  // Outputs (synchronously derived via useMemo)
  const b64Encoded = useMemo(() => {
    try {
      return encodeBase64(inputText);
    } catch {
      return 'Error encoding Base64';
    }
  }, [inputText]);

  const b64Decoded = useMemo(() => {
    try {
      return decodeBase64(inputText);
    } catch {
      return 'Input is not valid Base64';
    }
  }, [inputText]);

  const urlEncoded = useMemo(() => encodeUrl(inputText), [inputText]);
  const urlDecoded = useMemo(() => decodeUrl(inputText), [inputText]);

  // Synchronous MD5
  const md5Hash = useMemo(() => simpleMd5(inputText), [inputText]);

  // Asynchronous Web Crypto Hashes
  const [sha1Hash, setSha1Hash] = useState('');
  const [sha256Hash, setSha256Hash] = useState('');
  const [sha512Hash, setSha512Hash] = useState('');

  // Generators initialized via lazy initializers
  const [uuidList, setUuidList] = useState<string[]>(() => Array.from({ length: 4 }, () => generateUuidV4()));
  const [secretKey, setSecretKey] = useState(() => generateRandomSecret(32));

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    Promise.all([
      hashString('SHA-1', inputText),
      hashString('SHA-256', inputText),
      hashString('SHA-512', inputText),
    ]).then(([sha1, sha256, sha512]) => {
      if (isCurrent) {
        setSha1Hash(sha1);
        setSha256Hash(sha256);
        setSha512Hash(sha512);
      }
    });
    return () => {
      isCurrent = false;
    };
  }, [inputText]);

  const handleGenerateKeys = () => {
    const ids = Array.from({ length: 4 }, () => generateUuidV4());
    setUuidList(ids);
    setSecretKey(generateRandomSecret(32));
  };

  const copyVal = (val: string, keyName: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div className="tool-header">
        <div className="tool-title-row">
          <div className="tool-icon-wrapper" style={{ color: 'var(--accent-amber)' }}>
            <Binary size={22} />
          </div>
          <div>
            <h1 className="tool-title">Crypto & Codec Suite</h1>
            <p className="tool-desc">
              Unicode-safe Base64, URL encoding, cryptographic hashing (SHA-256, SHA-512, MD5), and random UUID/Secret generation.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {(['base64', 'url', 'hashes', 'generator'] as const).map((m) => (
            <button
              key={m}
              className={`btn btn-secondary ${mode === m ? 'btn-active' : ''}`}
              onClick={() => setMode(m)}
              style={{ textTransform: 'uppercase', fontSize: '0.78rem' }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {mode !== 'generator' && (
        <div className="panel" style={{ padding: '16px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>INPUT STRING</span>
            <button className="btn btn-ghost" onClick={() => setInputText('')}>Clear</button>
          </div>
          <input
            type="text"
            className="input-text"
            style={{ width: '100%', fontSize: '0.95rem' }}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type text to encode, decode, or hash..."
          />
        </div>
      )}

      {/* Mode 1: Base64 */}
      {mode === 'base64' && (
        <div className="split-pane">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Base64 Encoded</span>
              <button className="btn btn-primary" onClick={() => copyVal(b64Encoded, 'b64enc')}>
                {copiedKey === 'b64enc' ? <Check size={14} /> : <Copy size={14} />} Copy
              </button>
            </div>
            <textarea className="code-editor" readOnly value={b64Encoded} />
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">Base64 Decoded (If input is B64)</span>
              <button className="btn btn-primary" onClick={() => copyVal(b64Decoded, 'b64dec')}>
                {copiedKey === 'b64dec' ? <Check size={14} /> : <Copy size={14} />} Copy
              </button>
            </div>
            <textarea className="code-editor" readOnly value={b64Decoded} />
          </div>
        </div>
      )}

      {/* Mode 2: URL */}
      {mode === 'url' && (
        <div className="split-pane">
          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">URL Encoded</span>
              <button className="btn btn-primary" onClick={() => copyVal(urlEncoded, 'urlenc')}>
                {copiedKey === 'urlenc' ? <Check size={14} /> : <Copy size={14} />} Copy
              </button>
            </div>
            <textarea className="code-editor" readOnly value={urlEncoded} />
          </div>

          <div className="panel">
            <div className="panel-header">
              <span className="panel-title">URL Decoded</span>
              <button className="btn btn-primary" onClick={() => copyVal(urlDecoded, 'urldec')}>
                {copiedKey === 'urldec' ? <Check size={14} /> : <Copy size={14} />} Copy
              </button>
            </div>
            <textarea className="code-editor" readOnly value={urlDecoded} />
          </div>
        </div>
      )}

      {/* Mode 3: Hashes */}
      {mode === 'hashes' && (
        <div className="panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[
            { name: 'SHA-256 (Web Crypto)', val: sha256Hash },
            { name: 'SHA-512 (Web Crypto)', val: sha512Hash },
            { name: 'SHA-1 (Web Crypto)', val: sha1Hash },
            { name: 'MD5 (Checksum)', val: md5Hash },
          ].map((item) => (
            <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>{item.name}</span>
                <button className="btn btn-ghost" onClick={() => copyVal(item.val, item.name)}>
                  {copiedKey === item.name ? <Check size={13} /> : <Copy size={13} />}
                </button>
              </div>
              <input
                type="text"
                readOnly
                className="input-text"
                value={item.val}
                style={{ color: 'var(--accent-cyan)' }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Mode 4: Generators */}
      {mode === 'generator' && (
        <div className="panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Key size={18} style={{ color: 'var(--accent-cyan)' }} /> Cryptographically Secure Random Generators
            </span>
            <button className="btn btn-primary" onClick={handleGenerateKeys}>
              <RefreshCw size={14} /> Regenerate Batch
            </button>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              UUID v4 Batch
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {uuidList.map((id, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" readOnly className="input-text" value={id} style={{ flex: 1 }} />
                  <button className="btn btn-secondary" onClick={() => copyVal(id, id)}>
                    {copiedKey === id ? <Check size={14} /> : <Copy size={14} />}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
              32-Character High-Entropy Random Secret (API Key / JWT Secret)
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input type="text" readOnly className="input-text" value={secretKey} style={{ flex: 1, color: '#f59e0b' }} />
              <button className="btn btn-secondary" onClick={() => copyVal(secretKey, 'secret')}>
                {copiedKey === 'secret' ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
