# Contributing to DevPulse

First off, thank you for considering contributing to **DevPulse**! 🎉

DevPulse is designed to be **modular, ultra-fast, and 100% local-first**. Adding a new developer tool takes less than 5 minutes.

---

## 🛠️ How to Add a New Tool in 3 Steps

### 1. Create your Utility Engine
Add pure helper functions in `src/utils/<yourToolName>.ts`:
```typescript
export function processMyTool(input: string): string {
  // Pure function with no external API calls
  return result;
}
```

### 2. Create the Tool Component
Create `src/tools/<YourToolName>Tool.tsx` using DevPulse's shared UI components (`panel`, `split-pane`, `code-editor`, `btn`, etc.):
```tsx
import React, { useState } from 'react';
import { Sparkles, Copy, Check } from 'lucide-react';

export const MyNewTool: React.FC = () => {
  // Your UI logic here
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Tool header, inputs, split-pane */}
    </div>
  );
};
```

### 3. Register the Tool
1. In `src/types/index.ts`:
   - Add your tool's ID to `ToolId`
   - Add metadata (name, description, badge, search keywords) to `TOOLS_LIST`
2. In `src/components/Sidebar.tsx`:
   - Assign an icon in `ICONS_MAP`
3. In `src/App.tsx`:
   - Import and add case in `renderActiveTool()`

---

## 🔒 Important Contribution Rule: Zero-Leakage Policy

All tools **MUST** execute strictly in the client-side browser or local machine sandbox:
- ❌ Do NOT make outbound network requests or send payload data to third-party endpoints.
- ❌ Do NOT include telemetry, tracking, or analytics trackers.
- ✅ Leverage Web Crypto API, WebAssembly, or pure client algorithms.

---

## 🚀 Development Workflow

```bash
git clone https://github.com/li65261211/devpulse.git
cd devpulse
npm install
npm run dev
```

Before submitting a PR, make sure the build passes:
```bash
npm run build
```
