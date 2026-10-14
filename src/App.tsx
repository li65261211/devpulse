import { useState, useEffect, lazy, Suspense } from 'react';
import type { ToolId } from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';

// Lazy-loaded tools for code-splitting
const TypeConverterTool = lazy(() => import('./tools/TypeConverterTool').then(m => ({ default: m.TypeConverterTool })));
const DiffInspectorTool = lazy(() => import('./tools/DiffInspectorTool').then(m => ({ default: m.DiffInspectorTool })));
const CurlConverterTool = lazy(() => import('./tools/CurlConverterTool').then(m => ({ default: m.CurlConverterTool })));
const SqlFormatterTool = lazy(() => import('./tools/SqlFormatterTool').then(m => ({ default: m.SqlFormatterTool })));
const JwtStudioTool = lazy(() => import('./tools/JwtStudioTool').then(m => ({ default: m.JwtStudioTool })));
const RegexWorkbenchTool = lazy(() => import('./tools/RegexWorkbenchTool').then(m => ({ default: m.RegexWorkbenchTool })));
const CronInspectorTool = lazy(() => import('./tools/CronInspectorTool').then(m => ({ default: m.CronInspectorTool })));
const TimestampMatrixTool = lazy(() => import('./tools/TimestampMatrixTool').then(m => ({ default: m.TimestampMatrixTool })));
const CryptoCodecTool = lazy(() => import('./tools/CryptoCodecTool').then(m => ({ default: m.CryptoCodecTool })));
const MockGeneratorTool = lazy(() => import('./tools/MockGeneratorTool').then(m => ({ default: m.MockGeneratorTool })));

// Record map: eliminates switch-case boilerplate
const TOOL_COMPONENTS: Record<ToolId, React.LazyExoticComponent<React.ComponentType>> = {
  'type-converter': TypeConverterTool,
  'diff-inspector': DiffInspectorTool,
  'curl-converter': CurlConverterTool,
  'sql-formatter': SqlFormatterTool,
  'jwt-studio': JwtStudioTool,
  'regex-workbench': RegexWorkbenchTool,
  'cron-inspector': CronInspectorTool,
  'timestamp-matrix': TimestampMatrixTool,
  'crypto-codec': CryptoCodecTool,
  'mock-generator': MockGeneratorTool,
};

const VALID_TOOL_IDS = new Set<string>(Object.keys(TOOL_COMPONENTS));
const DEFAULT_TOOL: ToolId = 'type-converter';

/** Read the tool id from the URL hash, e.g. #jwt-studio */
function getToolFromHash(): ToolId {
  const hash = window.location.hash.replace('#', '');
  return VALID_TOOL_IDS.has(hash) ? (hash as ToolId) : DEFAULT_TOOL;
}

function ToolLoadingFallback() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      color: 'var(--text-dim)',
      fontSize: '0.9rem',
      gap: '10px',
    }}>
      <span className="loading-spinner" />
      Loading tool…
    </div>
  );
}

export function App() {
  const [activeToolId, setActiveToolId] = useState<ToolId>(getToolFromHash);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  // Sync hash → state when user navigates back/forward
  useEffect(() => {
    const onHashChange = () => setActiveToolId(getToolFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Update URL hash when tool changes (without full navigation)
  const handleSelectTool = (id: ToolId) => {
    setActiveToolId(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  // Global keyboard shortcuts (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const ActiveComponent = TOOL_COMPONENTS[activeToolId] ?? TOOL_COMPONENTS[DEFAULT_TOOL];

  return (
    <div className="app-container">
      {/* Top Header */}
      <Header onOpenSearch={() => setIsPaletteOpen(true)} />

      {/* Main Workspace Layout */}
      <div className="main-layout">
        <Sidebar activeToolId={activeToolId} onSelectTool={handleSelectTool} />
        <main className="content-area">
          <Suspense fallback={<ToolLoadingFallback />}>
            <ActiveComponent />
          </Suspense>
        </main>
      </div>

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onSelectTool={handleSelectTool}
      />
    </div>
  );
}

export default App;
