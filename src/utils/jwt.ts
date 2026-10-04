// JWT Decoding, Expiration Checking and Local Signature Verification

export interface JwtParsed {
  raw: string;
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  signature: string;
  isValidStructure: boolean;
  isExpired: boolean;
  issuedAt?: string;
  expiresAt?: string;
  remainingTime?: string;
  error?: string;
}

function base64UrlDecode(str: string): string {
  let output = str.replace(/-/g, '+').replace(/_/g, '/');
  switch (output.length % 4) {
    case 0:
      break;
    case 2:
      output += '==';
      break;
    case 3:
      output += '=';
      break;
    default:
      throw new Error('Illegal base64url string!');
  }
  return decodeURIComponent(
    escape(
      atob(output)
    )
  );
}

export function parseJwt(token: string): JwtParsed {
  const clean = token.trim();
  const parts = clean.split('.');

  if (parts.length !== 3) {
    return {
      raw: token,
      header: null,
      payload: null,
      signature: '',
      isValidStructure: false,
      isExpired: false,
      error: 'JWT must contain three dot-separated segments (header.payload.signature)',
    };
  }

  try {
    const headerStr = base64UrlDecode(parts[0]);
    const payloadStr = base64UrlDecode(parts[1]);

    const header = JSON.parse(headerStr);
    const payload = JSON.parse(payloadStr);

    let isExpired = false;
    let issuedAtStr: string | undefined;
    let expiresAtStr: string | undefined;
    let remainingTime: string | undefined;

    if (payload.iat && typeof payload.iat === 'number') {
      issuedAtStr = new Date(payload.iat * 1000).toLocaleString();
    }

    if (payload.exp && typeof payload.exp === 'number') {
      const expDate = new Date(payload.exp * 1000);
      expiresAtStr = expDate.toLocaleString();
      const diffMs = expDate.getTime() - Date.now();
      isExpired = diffMs <= 0;

      if (isExpired) {
        remainingTime = `Expired ${Math.abs(Math.round(diffMs / 1000 / 60))} minutes ago`;
      } else {
        const mins = Math.floor(diffMs / 1000 / 60);
        const hours = Math.floor(mins / 60);
        remainingTime = hours > 0 ? `Valid for ${hours}h ${mins % 60}m` : `Valid for ${mins} minutes`;
      }
    }

    return {
      raw: token,
      header,
      payload,
      signature: parts[2],
      isValidStructure: true,
      isExpired,
      issuedAt: issuedAtStr,
      expiresAt: expiresAtStr,
      remainingTime,
    };
  } catch (e) {
    return {
      raw: token,
      header: null,
      payload: null,
      signature: parts[2] || '',
      isValidStructure: false,
      isExpired: false,
      error: e instanceof Error ? e.message : 'Failed to decode JWT segments',
    };
  }
}

// Verify HS256 Signature using Web Crypto API
export async function verifyJwtHs256(token: string, secret: string): Promise<boolean> {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !secret) return false;

  const dataToSign = `${parts[0]}.${parts[1]}`;
  const enc = new TextEncoder();

  try {
    const key = await crypto.subtle.importKey(
      'raw',
      enc.encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    // Convert signature from base64url to Uint8Array
    let b64 = parts[2].replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const binarySig = atob(b64);
    const bytes = new Uint8Array(binarySig.length);
    for (let i = 0; i < binarySig.length; i++) {
      bytes[i] = binarySig.charCodeAt(i);
    }

    return await crypto.subtle.verify('HMAC', key, bytes, enc.encode(dataToSign));
  } catch {
    return false;
  }
}
