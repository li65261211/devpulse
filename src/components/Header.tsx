import React from 'react';
import { Search, ShieldCheck, Terminal, Sparkles } from 'lucide-react';

interface HeaderProps {
  onOpenSearch: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  return (
    <header className="top-header">
      <div className="brand-section">
        <div className="brand-logo">
          <Terminal size={18} strokeWidth={2.5} />
        </div>
        <div className="brand-title">
          <span>DevPulse</span>
          <span className="brand-badge">PRO</span>
        </div>
      </div>

      <button className="header-search-btn" onClick={onOpenSearch} title="Quick Command Palette">
        <Search size={15} />
        <span>Search tools or commands...</span>
        <span className="search-kbd">Ctrl+K</span>
      </button>

      <div className="header-status-group">
        <div className="privacy-pill" title="All operations run entirely in your local browser sandbox">
          <span className="status-dot" />
          <ShieldCheck size={14} />
          <span>Local-First • Zero Cloud Leakage</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-dim)', fontSize: '0.78rem' }}>
          <Sparkles size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span>v1.0.0-rc</span>
        </div>
      </div>
    </header>
  );
};
