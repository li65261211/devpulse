# Security Policy & Privacy Guarantee

## 🛡️ The Zero-Cloud-Leakage Contract

DevPulse is built from the ground up for software engineers who work with sensitive data, proprietary JSON schemas, enterprise JWT tokens, and private infrastructure keys.

### 1. Client-Side Only Execution
Every single transformation, formatting routine, cryptographic hashing, and decoding action runs strictly inside your local browser sandbox or native runtime.

- **No Remote Telemetry**: DevPulse contains zero analytics scripts (no Google Analytics, no tracking pixels, no telemetry).
- **No Remote Payload Transmission**: When you format a JSON object, decode a production JWT, or compare a diff, your text never leaves your machine.
- **Air-Gap Capable**: You can disconnect your network connection entirely or run DevPulse on an isolated intranet environment.

### 2. Reporting a Vulnerability

If you discover any security issue, please do not disclose it publicly. Contact the maintainer directly via GitHub Security Advisories or by filing an issue.
