import React from 'react';
import { Search, ShieldCheck, Terminal, Star, ExternalLink } from 'lucide-react';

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

      <button className="header-search-btn" onClick={onOpenSearch} title="Quick Command Palette (Ctrl+K)">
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

        <a
          href="https://github.com/li65261211/devpulse"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', padding: '4px 10px' }}
          title="Star DevPulse on GitHub"
        >
          <Star size={13} style={{ color: '#fbbf24', fill: '#fbbf24' }} />
          <span>Star on GitHub</span>
          <ExternalLink size={12} style={{ color: 'var(--text-dim)' }} />
        </a>
      </div>
    </header>
  );
};
