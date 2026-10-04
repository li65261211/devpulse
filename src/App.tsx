import { useState, useEffect } from 'react';
import type { ToolId } from './types';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { CommandPalette } from './components/CommandPalette';

// Tools
import { TypeConverterTool } from './tools/TypeConverterTool';
import { DiffInspectorTool } from './tools/DiffInspectorTool';
import { CurlConverterTool } from './tools/CurlConverterTool';
import { SqlFormatterTool } from './tools/SqlFormatterTool';
import { JwtStudioTool } from './tools/JwtStudioTool';
import { RegexWorkbenchTool } from './tools/RegexWorkbenchTool';
import { CronInspectorTool } from './tools/CronInspectorTool';
import { TimestampMatrixTool } from './tools/TimestampMatrixTool';
import { CryptoCodecTool } from './tools/CryptoCodecTool';
import { MockGeneratorTool } from './tools/MockGeneratorTool';

export function App() {
  const [activeToolId, setActiveToolId] = useState<ToolId>('type-converter');
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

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

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'type-converter':
        return <TypeConverterTool />;
      case 'diff-inspector':
        return <DiffInspectorTool />;
      case 'curl-converter':
        return <CurlConverterTool />;
      case 'sql-formatter':
        return <SqlFormatterTool />;
      case 'jwt-studio':
        return <JwtStudioTool />;
      case 'regex-workbench':
        return <RegexWorkbenchTool />;
      case 'cron-inspector':
        return <CronInspectorTool />;
      case 'timestamp-matrix':
        return <TimestampMatrixTool />;
      case 'crypto-codec':
        return <CryptoCodecTool />;
      case 'mock-generator':
        return <MockGeneratorTool />;
      default:
        return <TypeConverterTool />;
    }
  };

  return (
    <div className="app-container">
      {/* Top Header */}
      <Header onOpenSearch={() => setIsPaletteOpen(true)} />

      {/* Main Workspace Layout */}
      <div className="main-layout">
        <Sidebar activeToolId={activeToolId} onSelectTool={setActiveToolId} />
        <main className="content-area">
          {renderActiveTool()}
        </main>
      </div>

      {/* Global Command Palette Modal */}
      <CommandPalette
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onSelectTool={setActiveToolId}
      />
    </div>
  );
}

export default App;
