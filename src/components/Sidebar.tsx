import React from 'react';
import {
  Code2,
  KeyRound,
  Regex,
  Clock,
  Binary,
  Database,
  Layers,
  Shield,
  FileCode2,
  GitCompare,
  Terminal,
  FileSpreadsheet,
  CalendarDays,
} from 'lucide-react';
import { TOOLS_LIST } from '../types';
import type { ToolId } from '../types';

interface SidebarProps {
  activeToolId: ToolId;
  onSelectTool: (id: ToolId) => void;
}

const ICONS_MAP: Record<ToolId, React.ReactNode> = {
  'type-converter': <Code2 className="icon" />,
  'diff-inspector': <GitCompare className="icon" />,
  'curl-converter': <Terminal className="icon" />,
  'sql-formatter': <FileSpreadsheet className="icon" />,
  'jwt-studio': <KeyRound className="icon" />,
  'regex-workbench': <Regex className="icon" />,
  'cron-inspector': <Clock className="icon" />,
  'timestamp-matrix': <CalendarDays className="icon" />,
  'crypto-codec': <Binary className="icon" />,
  'mock-generator': <Database className="icon" />,
};

export const Sidebar: React.FC<SidebarProps> = ({ activeToolId, onSelectTool }) => {
  const codeTools = TOOLS_LIST.filter((t) => t.category === 'code');
  const secTools = TOOLS_LIST.filter((t) => t.category === 'security');
  const syntaxTools = TOOLS_LIST.filter((t) => t.category === 'syntax');
  const dataTools = TOOLS_LIST.filter((t) => t.category === 'data');

  const renderGroup = (title: string, groupIcon: React.ReactNode, tools: typeof TOOLS_LIST) => (
    <nav style={{ marginBottom: '14px' }} aria-label={title}>
      <div className="nav-group-title" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {groupIcon}
        <span>{title}</span>
      </div>
      {tools.map((tool) => {
        const isActive = tool.id === activeToolId;
        return (
          <button
            key={tool.id}
            type="button"
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onSelectTool(tool.id)}
            aria-current={isActive ? 'page' : undefined}
            title={tool.description}
          >
            {ICONS_MAP[tool.id]}
            <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'left' }}>
              {tool.name}
            </span>
            {tool.badge && (
              <span
                style={{
                  fontSize: '0.62rem',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  background: isActive ? 'rgba(6, 182, 212, 0.25)' : 'var(--bg-elevated)',
                  color: isActive ? 'var(--accent-cyan)' : 'var(--text-dim)',
                  fontWeight: 600,
                }}
              >
                {tool.badge}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <aside className="sidebar" role="navigation" aria-label="Tool navigation">
      {renderGroup('Contracts & Code', <FileCode2 size={13} />, codeTools)}
      {renderGroup('Syntax & Time', <Layers size={13} />, syntaxTools)}
      {renderGroup('Security & Crypto', <Shield size={13} />, secTools)}
      {renderGroup('Data & Simulation', <Database size={13} />, dataTools)}

      <div style={{ marginTop: 'auto', padding: '12px 10px', borderTop: '1px solid var(--border-subtle)', fontSize: '0.74rem', color: 'var(--text-dim)' }}>
        <p>⚡ 100% Client-Side Sandbox</p>
        <p style={{ marginTop: '3px' }}>Press <kbd style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.72rem' }}>Ctrl+K</kbd> to switch</p>
      </div>
    </aside>
  );
};
