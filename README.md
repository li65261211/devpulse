# ⚡ DevPulse — Local-First Developer Workbench

<p align="center">
  <strong>The modern, privacy-first, zero-leakage Swiss Army Knife for software engineers.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Web%20%7C%20Local-06B6D4?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/License-MIT-10B981?style=flat-square" alt="License" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Build-Vite-646CFF?style=flat-square&logo=vite" alt="Vite" />
</p>

---

## 🌟 Key Highlights

- **🔒 100% Local-First & Zero Cloud Leakage**: All parsing, AST transformations, and crypto hashing run strictly within the client-side browser sandbox. No sensitive JSON, API keys, or production secrets are ever sent to remote servers.
- **⚡ Blazing Fast**: Built with React 19, TypeScript, and Vite with sub-second cold starts and instant HMR.
- **⌨️ Universal Command Palette**: Jump between any tool in milliseconds with `Ctrl + K` / `Cmd + K`.
- **🎨 Modern Dark Aesthetic**: Crafted with sleek glassmorphism panels, customized typography (Inter + JetBrains Mono), and micro-animations.

---

## 🛠️ Tool Suite (10 Built-In Tools)

| Category | Tool | Description |
| :--- | :--- | :--- |
| **Contracts & Code** | **Type & Contract Converter** | Convert JSON to TypeScript interfaces, Go Structs (with `json` & `db` tags), Rust Structs (Serde), Python Pydantic v2, and SQL DDL tables. |
| **Contracts & Code** | **Text & Code Diff Inspector** | Real-time Myers LCS diff with Unified and Side-by-Side views, addition/deletion line counters, and whitespace toggles. |
| **Contracts & Code** | **cURL Command to Code** | Parse raw browser `cURL` commands into idiomatic JavaScript (`fetch` / `axios`), Python (`requests`), and Go (`net/http`). |
| **Syntax & Time** | **SQL Formatter & Minifier** | Beautify complex SQL statements with keyword uppercase enforcement, customizable indents, and single-line minification. |
| **Syntax & Time** | **Regex Workbench** | Live regex evaluation with capture group inspection, real-time match highlight, and common presets (IPv4, Email, URL, UUID). |
| **Syntax & Time** | **Cron Timeline Inspector** | Plain-English natural language schedule descriptions and future 10-execution timestamp simulator. |
| **Syntax & Time** | **Timestamp & Timezone Matrix** | Live high-precision epoch clock (sec/ms) with global 7-region timezone matrix and relative time calculations. |
| **Security & Crypto** | **JWT Studio & Inspector** | Decode Header & Payload claims, evaluate expiration countdowns, and verify HS256 signatures locally via Web Crypto API. |
| **Security & Crypto** | **Crypto & Codec Suite** | Unicode-safe Base64, URL encode/decode, SHA-256 / SHA-512 / SHA-1 / MD5 hashes, and high-entropy random UUID/Secret generator. |
| **Data & Simulation** | **Mock Data Synthesizer** | Generate realistic synthetic datasets (Users, Products, Transactions, Server Logs) with one-click export to JSON or SQL `INSERT INTO`. |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)
- `npm` or `pnpm`

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/devpulse.git
cd devpulse

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## 🛡️ Privacy Guarantee

DevPulse does not contain any third-party tracking scripts, telemetry, or external network calls. You can run it completely air-gapped without an active internet connection.

---

## 📄 License

MIT License © 2026 DevPulse Team.
