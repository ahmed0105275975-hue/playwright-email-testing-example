// tests/helpers/inbox.ts
const BASE = 'https://quickinbox.net';

export type Email = {
  id: string;
  from: string;
  subject: string;
  text: string;
  html: string;
  receivedAt: number;
};

/** Creates a new disposable address that lives for `minutes` (5-30). */
export async function createInbox(minutes = 10) {
  const res = await fetch(`${BASE}/api/generate`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ minutes }),
  });
  if (!res.ok) throw new Error(`createInbox failed: ${res.status} ${await res.text()}`);
  const { address } = (await res.json()) as { address: string };
  return { address, local: address.split('@')[0] };
}

/** Polls the inbox until an email matching `subject` arrives, or times out. */
export async function waitForEmail(
  local: string,
  { subject = '', timeoutMs = 60_000, intervalMs = 2_000 } = {},
): Promise<Email> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(`${BASE}/api/inbox/${local}`);
    if (res.ok) {
      const { messages } = (await res.json()) as { messages: Email[] };
      const hit = messages.find((m) => m.subject.includes(subject));
      if (hit) return hit;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`No email with subject "${subject}" within ${timeoutMs} ms`);
}

/** Returns the first link in the email whose URL matches `pattern`. */
export function extractLink(email: Email, pattern: RegExp) {
  const links = [...(email.html || '').matchAll(/href="([^"]+)"/g)]
    .map((m) => m[1].replace(/&amp;/g, '&'));
  const link = links.find((url) => pattern.test(url));
  if (!link) throw new Error(`No link matching ${pattern} in "${email.subject}"`);
  return link;
}

/** Returns the first 4-8 digit code in the email text (an OTP). */
export function extractCode(email: Email) {
  const match = (email.text || '').match(/\b(\d{4,8})\b/);
  if (!match) throw new Error(`No code found in "${email.subject}"`);
  return match[1];
}
