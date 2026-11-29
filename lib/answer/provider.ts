// LlmProvider interface (Section 5.2): any OpenAI-compatible endpoint, configured
// only by environment variables. Default target: OpenRouter free models.
//
// Multi-key failover: when LLM_API_KEYS holds a comma-separated list (the owner's
// own keys for the same provider), a call that fails with HTTP 429 or any 5xx is
// retried once per remaining key, in order, with a small backoff. The last key
// that succeeded is tried first on the next call. With only LLM_API_KEY set the
// behaviour is exactly the original single-key behaviour.
export interface ChatMessage { role: "system" | "user" | "assistant"; content: string }
export interface StreamChunk { text: string }
export interface Usage { tokensIn: number; tokensOut: number; costUsd: number }

const BASE = process.env.LLM_BASE_URL || "https://openrouter.ai/api/v1";
export const ANSWER_MODEL = process.env.LLM_MODEL || "meta-llama/llama-3.3-70b-instruct:free";
export const JUDGE_MODEL = process.env.JUDGE_MODEL || "qwen/qwen-2.5-72b-instruct:free";
// Nominal per-1M-token prices used only for the budget guardrail display; free-tier
// models are billed 0 by the provider, so recorded cost stays 0 unless priced here.
const PRICE_PER_M: Record<string, { in: number; out: number }> = {};
export function costFor(model: string, tokensIn: number, tokensOut: number): number {
  const p = PRICE_PER_M[model]; if (!p) return 0;
  return (tokensIn * p.in + tokensOut * p.out) / 1_000_000;
}
// The configured API keys, in failover order. Falls back to the single
// LLM_API_KEY; returns [""] when nothing is configured, matching the original
// behaviour of sending an empty bearer token.
export function llmApiKeys(): string[] {
  const list = (process.env.LLM_API_KEYS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (list.length) return list;
  const single = (process.env.LLM_API_KEY || "").trim();
  return [single];
}
// Index of the key that most recently succeeded; calls start there so a key
// whose quota is exhausted is not retried first on every request. It is only
// a starting hint — every call still makes at most one full pass of the list.
let preferredKey = 0;
function retryableStatus(status: number): boolean {
  return status === 429 || status >= 500;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
function headersFor(key: string) {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${key}`,
    "HTTP-Referer": process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    "X-Title": "Verdict",
  };
}
// True for failures where trying the next key can help: a network-level fetch
// error. Our own "llm http NNN" errors (non-retryable statuses) and the
// caller's timeout abort are rethrown immediately.
function canFailOver(e: unknown): boolean {
  if (e instanceof Error) {
    if (e.name === "AbortError") return false;
    if (e.message.startsWith("llm http")) return false;
  }
  return true;
}
export async function* streamChat(messages: ChatMessage[], opts: { model?: string; maxTokens?: number; timeoutMs?: number } = {}): AsyncGenerator<StreamChunk, Usage> {
  const model = opts.model || ANSWER_MODEL;
  const keys = llmApiKeys();
  const start = preferredKey % keys.length;
  let usage: Usage = { tokensIn: 0, tokensOut: 0, costUsd: 0 };
  for (let a = 0; a < keys.length; a++) {
    const ki = (start + a) % keys.length;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs || 25000);
    let yielded = false;
    try {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: "POST", headers: headersFor(keys[ki]), signal: ctrl.signal,
        body: JSON.stringify({ model, messages, temperature: 0, max_tokens: opts.maxTokens || 600, stream: true, stream_options: { include_usage: true } }),
      });
      if (!res.ok || !res.body) {
        if (res && retryableStatus(res.status) && a < keys.length - 1) {
          clearTimeout(timer);
          await sleep(300 * (a + 1));
          continue;
        }
        throw new Error(`llm http ${res.status}`);
      }
      preferredKey = ki;
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n"); buf = lines.pop() || "";
        for (const line of lines) {
          const t = line.trim();
          if (!t.startsWith("data:")) continue;
          const data = t.slice(5).trim();
          if (data === "[DONE]") continue;
          try {
            const json = JSON.parse(data);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) { yielded = true; yield { text: delta }; }
            if (json.usage) usage = { tokensIn: json.usage.prompt_tokens || 0, tokensOut: json.usage.completion_tokens || 0, costUsd: 0 };
          } catch { /* partial line */ }
        }
      }
      usage.costUsd = costFor(model, usage.tokensIn, usage.tokensOut);
      return usage;
    } catch (e) {
      // Once text has been yielded the stream cannot be restarted without
      // duplicating content, so mid-stream failures propagate as before.
      if (!yielded && a < keys.length - 1 && canFailOver(e)) {
        clearTimeout(timer);
        await sleep(300 * (a + 1));
        continue;
      }
      throw e;
    } finally { clearTimeout(timer); }
  }
  usage.costUsd = costFor(model, usage.tokensIn, usage.tokensOut);
  return usage;
}
export async function completeChat(messages: ChatMessage[], opts: { model?: string; maxTokens?: number; timeoutMs?: number } = {}): Promise<{ text: string; usage: Usage }> {
  const model = opts.model || JUDGE_MODEL;
  const keys = llmApiKeys();
  const start = preferredKey % keys.length;
  let lastError: unknown = null;
  for (let a = 0; a < keys.length; a++) {
    const ki = (start + a) % keys.length;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs || 25000);
    try {
      const res = await fetch(`${BASE}/chat/completions`, {
        method: "POST", headers: headersFor(keys[ki]), signal: ctrl.signal,
        body: JSON.stringify({ model, messages, temperature: 0, max_tokens: opts.maxTokens || 400 }),
      });
      if (!res.ok) {
        if (retryableStatus(res.status) && a < keys.length - 1) {
          await sleep(300 * (a + 1));
          continue;
        }
        throw new Error(`llm http ${res.status}`);
      }
      preferredKey = ki;
      const json = await res.json();
      const text = json.choices?.[0]?.message?.content || "";
      const u = json.usage || {};
      const usage: Usage = { tokensIn: u.prompt_tokens || 0, tokensOut: u.completion_tokens || 0, costUsd: costFor(model, u.prompt_tokens || 0, u.completion_tokens || 0) };
      return { text, usage };
    } catch (e) {
      lastError = e;
      if (a < keys.length - 1 && canFailOver(e)) {
        await sleep(300 * (a + 1));
        continue;
      }
      throw e;
    } finally { clearTimeout(timer); }
  }
  throw lastError instanceof Error ? lastError : new Error("llm request failed");
}
