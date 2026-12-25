// Kadraj yapay zekâ köprüsü (Cloudflare Worker)
// - Anthropic API anahtarı yalnızca Cloudflare'de "Secret" olarak durur (ANTHROPIC_API_KEY); sitede ya da GitHub'da görünmez.
// - Yalnızca Kadraj'a giriş yapmış kişilerin isteklerini kabul eder: her istekte Firebase kimlik jetonu doğrulanır.
// - Kişi başına günlük sınır vardır (DAILY_LIMIT). Asıl harcama sınırını Anthropic Console > Limits'ten koy.
import Anthropic from "@anthropic-ai/sdk";
import { handlePush, vapidKeys, fcmSa } from "./push.js";

const JWKS_URL_DEFAULT = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX_MESSAGES = 24;
const MAX_CHARS = 60000;
const MAX_IMAGE_B64 = 1_500_000;

let jwksCache = { keys: null, at: 0 };
const usage = new Map(); // uid -> {day, n, recent: number[]}  (her Worker kopyasında ayrı tutulur; kaba bir sınır)

const enc = new TextEncoder();
function b64urlBytes(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function b64urlJson(s) {
  return JSON.parse(new TextDecoder().decode(b64urlBytes(s)));
}

async function googleKeys(env, force) {
  if (!force && jwksCache.keys && Date.now() - jwksCache.at < 3600e3) return jwksCache.keys;
  const r = await fetch(env.JWKS_URL || JWKS_URL_DEFAULT);
  if (!r.ok) throw new Error("jwks");
  const j = await r.json();
  jwksCache = { keys: j.keys || [], at: Date.now() };
  return jwksCache.keys;
}

// Firebase kimlik jetonunu doğrular, kişinin uid'sini döndürür.
async function verifyFirebase(token, env) {
  const parts = String(token || "").split(".");
  if (parts.length !== 3) throw new Error("token");
  const [h, p, s] = parts;
  const header = b64urlJson(h);
  const payload = b64urlJson(p);
  if (header.alg !== "RS256" || !header.kid) throw new Error("token");
  let keys = await googleKeys(env, false);
  let jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    keys = await googleKeys(env, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) throw new Error("token");
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: "RS256", ext: true }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64urlBytes(s), enc.encode(h + "." + p));
  if (!ok) throw new Error("token");
  const project = env.FIREBASE_PROJECT || "kadraj-6f1e0";
  const nowS = Math.floor(Date.now() / 1000);
  if (payload.aud !== project || payload.iss !== "https://securetoken.google.com/" + project) throw new Error("token");
  if (!(payload.exp > nowS) || !(payload.iat <= nowS + 300) || !payload.sub) throw new Error("token");
  return payload.sub;
}

function allowedOrigin(req, env) {
  const origin = req.headers.get("Origin") || "";
  const list = String(env.ALLOWED_ORIGINS || "https://northpixel-tr.github.io").split(",").map((x) => x.trim()).filter(Boolean);
  return list.includes(origin) ? origin : "";
}
function cors(origin) {
  const h = { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin" };
  if (origin) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
function json(obj, status, origin) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...cors(origin) } });
}

// Kişi başına: 10 dakikada en fazla 20, günde en fazla DAILY_LIMIT istek.
function takeQuota(uid, env) {
  const day = new Date().toISOString().slice(0, 10);
  const lim = Math.max(1, parseInt(env.DAILY_LIMIT || "60", 10) || 60);
  let u = usage.get(uid);
  if (!u || u.day !== day) u = { day, n: 0, recent: [] };
  const t = Date.now();
  u.recent = u.recent.filter((x) => t - x < 600e3);
  if (u.n >= lim || u.recent.length >= 20) {
    usage.set(uid, u);
    return false;
  }
  u.n++;
  u.recent.push(t);
  usage.set(uid, u);
  if (usage.size > 5000) usage.clear();
  return true;
}

// 7.4.6 Günlük soru hakkı kalıcı: Türkiye günü (gece yarısı sıfırlanır), sayaç AI_CONFIG KV'de "q:<gün>:<uid>" (2 gün sonra kendiliğinden silinir).
// KV yoksa eski bellek sayacı kullanılır. Yanıtı başarısız olan soru hakkı geri verir.
function trDay() { return new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); }
function qLimit(env) { return Math.max(1, parseInt(env.DAILY_LIMIT || "60", 10) || 60); }
async function quotaRead(uid, env) {
  const limit = qLimit(env);
  if (!env.AI_CONFIG || typeof env.AI_CONFIG.get !== "function") { const u = usage.get(uid); return { used: u && u.day === new Date().toISOString().slice(0, 10) ? u.n : 0, limit }; }
  let used = 0;
  try { used = parseInt(await env.AI_CONFIG.get("q:" + trDay() + ":" + uid), 10) || 0; } catch {}
  return { used, limit };
}
async function takeQuotaKV(uid, env) {
  if (!env.AI_CONFIG || typeof env.AI_CONFIG.put !== "function") { const ok = takeQuota(uid, env); const q = await quotaRead(uid, env); return { ok, ...q }; }
  const t = Date.now(), limit = qLimit(env);
  let u = usage.get("b:" + uid) || { recent: [] };
  u.recent = u.recent.filter((x) => t - x < 60e3);
  const { used } = await quotaRead(uid, env);
  if (used >= limit || u.recent.length >= 10) return { ok: false, used, limit, burst: used < limit };
  u.recent.push(t); usage.set("b:" + uid, u);
  try { await env.AI_CONFIG.put("q:" + trDay() + ":" + uid, String(used + 1), { expirationTtl: 172800 }); } catch {}
  return { ok: true, used: used + 1, limit };
}
async function quotaBack(uid, env, used) {
  if (!env.AI_CONFIG || typeof env.AI_CONFIG.put !== "function" || used < 1) return used;
  try { await env.AI_CONFIG.put("q:" + trDay() + ":" + uid, String(used - 1), { expirationTtl: 172800 }); } catch { return used; }
  return used - 1;
}

// 7.5.1 Pusula: kurucu denetimi (admin/k724'e kişinin kendi jetonuyla yazabiliyorsa kurucudur; kurallar yalnızca sahibine izin verir), 10 dk bellekte.
const pusulaOk = new Map();
async function pusulaOwner(uid, token, env, fetcher = fetch) {
  const c = pusulaOk.get(uid);
  if (c && Date.now() - c < 600e3) return true;
  const project = env.FIREBASE_PROJECT || "kadraj-6f1e0";
  try {
    const r = await fetcher("https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(project) + "/databases/(default)/documents/admin/k724?updateMask.fieldPaths=pusulaAt", {
      method: "PATCH", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ fields: { pusulaAt: { timestampValue: new Date().toISOString() } } }),
    });
    if (r.ok) { pusulaOk.set(uid, Date.now()); return true; }
  } catch {}
  return false;
}
function puLimit(env) { return Math.max(1, parseInt(env.PUSULA_DAILY_LIMIT || "200", 10) || 200); }
async function takePusulaQuota(uid, env) {
  const t = Date.now(), limit = puLimit(env), key = "pq:" + trDay() + ":" + uid;
  let u = usage.get("pb:" + uid) || { recent: [] };
  u.recent = u.recent.filter((x) => t - x < 600e3);
  let used = 0;
  if (env.AI_CONFIG && typeof env.AI_CONFIG.get === "function") { try { used = parseInt(await env.AI_CONFIG.get(key), 10) || 0; } catch {} }
  else { const m = usage.get("pd:" + uid); used = m && m.day === trDay() ? m.n : 0; }
  if (used >= limit || u.recent.length >= 40) return { ok: false, used, limit, burst: used < limit };
  u.recent.push(t); usage.set("pb:" + uid, u);
  if (env.AI_CONFIG && typeof env.AI_CONFIG.put === "function") { try { await env.AI_CONFIG.put(key, String(used + 1), { expirationTtl: 172800 }); } catch {} }
  else usage.set("pd:" + uid, { day: trDay(), n: used + 1 });
  return { ok: true, used: used + 1, limit };
}
async function pusulaBack(uid, env, used) {
  if (used < 1) return used;
  if (env.AI_CONFIG && typeof env.AI_CONFIG.put === "function") { try { await env.AI_CONFIG.put("pq:" + trDay() + ":" + uid, String(used - 1), { expirationTtl: 172800 }); } catch { return used; } }
  else usage.set("pd:" + uid, { day: trDay(), n: used - 1 });
  return used - 1;
}

// 5.1 bildirimler: kişi başına 10 dakikada en fazla 80, günde en fazla PUSH_DAILY_LIMIT (varsayılan 600) gönderim isteği.
const pushUsage = new Map();
function takePushQuota(uid, env) {
  const day = new Date().toISOString().slice(0, 10);
  const lim = Math.max(1, parseInt(env.PUSH_DAILY_LIMIT || "600", 10) || 600);
  let u = pushUsage.get(uid);
  if (!u || u.day !== day) u = { day, n: 0, recent: [] };
  const t = Date.now();
  u.recent = u.recent.filter((x) => t - x < 600e3);
  if (u.n >= lim || u.recent.length >= 80) {
    pushUsage.set(uid, u);
    return false;
  }
  u.n++;
  u.recent.push(t);
  pushUsage.set(uid, u);
  if (pushUsage.size > 5000) pushUsage.clear();
  return true;
}

// 5.1.1 İnternet araması (ücretsiz yol): TAVILY_API_KEY varsa genel bilgi soruları Tavily ile aranır (ayda 1000 ücretsiz arama).
// İstemci "search" alanında ya true ya da kişinin asıl sorusunu (metin) gönderir. Metinse yalnızca soru gibi görünen ve
// Kadraj'ın kendisiyle ilgili olmayan mesajlarda aranır; kota boşa gitmesin diye kişi başına günde SEARCH_DAILY_LIMIT (varsayılan 20).
const Q_HINT = /\?|(^|[\s,.;:'"(])(kim|kimdir|kimin|ne zaman|nedir|ne demek|kaç|kaçta|hangi|nerede|nereye|nereden|neden|niçin|niye|haber|bugün|dün|yarın|güncel|son durum|fiyat|hava durumu|skor|maç|sonuç|kazandı|kaybetti|öldü|doğdu|başkent|nüfus|tarihi|ne oldu|araştır|internette)/i;
const APP_HINT = /kadraj|klaket|flick|hikâye|hikaye|profil|ayar|takip|sohbet|bildirim|şifre|tema|rota|clawd|meydan|satranç|anket|yönetici|paylaş|uygulama|beğen|yorum/i;
function lastUserText(messages) {
  for (let i = (messages || []).length - 1; i >= 0; i--) if (messages[i].role === "user") return flatText(messages[i].content);
  return "";
}
function searchQuery(body, messages) {
  const s = body.search;
  if (typeof s === "string") {
    const q = s.replace(/\s+/g, " ").trim().slice(0, 380);
    if (q.length < 6 || APP_HINT.test(q) || !Q_HINT.test(q)) return "";
    return q;
  }
  if (s === true) return lastUserText(messages).replace(/\s+/g, " ").trim().slice(0, 380);
  return "";
}
const searchUsage = new Map();
function takeSearchQuota(uid, env) {
  const day = new Date().toISOString().slice(0, 10);
  const lim = Math.max(0, parseInt(env.SEARCH_DAILY_LIMIT || "20", 10) || 0);
  let u = searchUsage.get(uid);
  if (!u || u.day !== day) u = { day, n: 0 };
  if (u.n >= lim) return false;
  u.n++;
  searchUsage.set(uid, u);
  if (searchUsage.size > 5000) searchUsage.clear();
  return true;
}
async function tavily(env, q, fetcher = fetch) {
  const r = await fetcher("https://api.tavily.com/search", {
    method: "POST", ...(typeof AbortSignal !== "undefined" && AbortSignal.timeout ? { signal: AbortSignal.timeout(3500) } : {}),
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + String(env.TAVILY_API_KEY).trim() },
    body: JSON.stringify({ query: q, search_depth: "basic", max_results: 5, include_answer: false }),
  });
  if (!r.ok) return [];
  const j = await r.json();
  return (Array.isArray(j && j.results) ? j.results : [])
    .filter((x) => x && /^https?:\/\//.test(String(x.url || "")))
    .slice(0, 5)
    .map((x) => ({ title: String(x.title || x.url).slice(0, 160), url: String(x.url), content: String(x.content || "").replace(/\s+/g, " ").slice(0, 700) }));
}
function hostOf(u) {
  try {
    return new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

// İstemciden gelen mesajları sıkıca denetler (yalnızca metin ve küçük resimler).
function cleanMessages(raw) {
  if (!Array.isArray(raw) || !raw.length || raw.length > MAX_MESSAGES) return null;
  let chars = 0;
  const out = [];
  for (const m of raw) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return null;
    if (typeof m.content === "string") {
      if (!m.content.trim()) continue;
      chars += m.content.length;
      out.push({ role: m.role, content: m.content });
      continue;
    }
    if (!Array.isArray(m.content)) return null;
    const blocks = [];
    for (const b of m.content) {
      if (b && b.type === "text" && typeof b.text === "string") {
        chars += b.text.length;
        blocks.push({ type: "text", text: b.text });
      } else if (m.role === "user" && b && b.type === "image" && b.source && b.source.type === "base64" && /^image\/(jpeg|png|webp|gif)$/.test(b.source.media_type) && typeof b.source.data === "string" && b.source.data.length <= MAX_IMAGE_B64) {
        blocks.push({ type: "image", source: { type: "base64", media_type: b.source.media_type, data: b.source.data } });
      } else return null;
    }
    if (blocks.length) out.push({ role: m.role, content: blocks });
  }
  if (!out.length || out[0].role !== "user" || chars > MAX_CHARS) return null;
  return out;
}

function supportsDynamicSearch(model) {
  return /^claude-(opus-5|opus-4-[678]|sonnet-5|sonnet-4-6|fable-5)/.test(model);
}
function supportsDefaultFallback(model) {
  return /^claude-(opus-5|fable-5|sonnet-5-5)/.test(model);
}

// Ücretsiz yol: Anthropic anahtarı yoksa Cloudflare Workers AI (açık kaynaklı model, günlük ücretsiz kota, anahtar gerekmez).
function flatText(c) {
  if (typeof c === "string") return c;
  return (c || []).filter((b) => b.type === "text").map((b) => b.text).join("\n");
}
// Ücretsiz yolda metin modeli fotoğraf göremez. Son kullanıcı mesajında fotoğraf varsa önce bir görsel modeline betimletilir,
// betimleme sisteme eklenir. Modeller sırayla denenir (Cloudflare model kaldırırsa sıradaki çalışır; VISION_MODEL ile değiştirilebilir).
const VISION_MODELS = ["@cf/google/gemma-4-26b-a4b-it", "@cf/meta/llama-4-scout-17b-16e-instruct", "@cf/llava-hf/llava-1.5-7b-hf"];
// 25 Aralık 2026 (w10): Gemma verilen 300 jetonu düşünürken bitirip boş dönüyor, iş 30 sn süren Llama 4 Scout'a kalıyordu (Rota fotoğrafa ~47 sn'de yanıt veriyordu).
// Düşünme kapatıldı (~3,5 sn) ve fotoğraftaki yazı artık özetlenmiyor, olduğu gibi aktarılıyor (soru, şıklar, şekildeki uzunluklar).
const VISION_PROMPT = "If the photo contains writing, first copy ALL of it exactly as written, in its original language, line by line, including numbers, formulas and answer choices. Then, if there is a figure, table or graph, describe it precisely: every label, length, angle, mark and which points are connected. If there is no writing, describe the main subject, setting, colors and any notable detail in 3-5 sentences. Do not solve anything. Do not guess names of people.";
function lastImage(messages) {
  const m = messages[messages.length - 1];
  if (!m || m.role !== "user" || !Array.isArray(m.content)) return null;
  const b = m.content.find((x) => x.type === "image");
  return b ? b.source : null;
}
async function describeImage(env, src) {
  const list = env.VISION_MODEL ? [String(env.VISION_MODEL), ...VISION_MODELS] : VISION_MODELS;
  for (const model of list) {
    try {
      let r;
      if (/llava/.test(model)) {
        const bin = atob(src.data);
        const bytes = new Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        r = await env.AI.run(model, { image: bytes, prompt: VISION_PROMPT, max_tokens: 300 });
      } else {
        r = await env.AI.run(model, {
          messages: [{ role: "user", content: [{ type: "text", text: VISION_PROMPT }, { type: "image_url", image_url: { url: "data:" + src.media_type + ";base64," + src.data } }] }],
          max_tokens: 900,
          ...(/gemma/.test(model) ? { chat_template_kwargs: { enable_thinking: false } } : {}),
        });
      }
      const t = String((r && (r.description ?? r.response ?? r.result?.response ?? r.choices?.[0]?.message?.content)) || "").trim();
      if (t) return t.slice(0, 3500);
    } catch {}
  }
  return "";
}
// Workers AI yanıtından metni çıkarır: Llama {response}, gpt-oss (Responses API) {output_text} ya da output[].content[].text, OpenAI biçimi choices.
function outText(r) {
  if (!r) return "";
  if (typeof r === "string") return r.trim();
  let t = r.response ?? r.result?.response ?? r.output_text ?? "";
  if (!t && Array.isArray(r.output)) {
    for (const o of r.output) {
      if (o && o.type === "message" && Array.isArray(o.content)) for (const c of o.content) if (c && (c.type === "output_text" || c.type === "text") && typeof c.text === "string") t += c.text;
    }
  }
  if (!t && Array.isArray(r.choices)) t = r.choices[0]?.message?.content || "";
  return String(t || "").trim();
}
// 15 Aralık 2026 Groq: sahibi "Gemini çok yavaş, hızlı AI" dedi. Groq (OpenAI uyumlu, çok hızlı) anahtarı Secret GROQ_API_KEY ya da
// KV "groq" (Yönetici › Yapay zekâ › Groq kutusu, /ai-config/groq). Varsa /ask önce Groq'u dener (toplam GROQ_TOTAL), olmazsa eski yol (Gemini → Workers AI).
// 21 Aralık 2026 (w9): Groq'ta kimi-k2 ve llama-3.3-70b artık yok (/models). Ölçüm (Rota sistemiyle, ~700 jeton): gpt-oss-120b reasoning
// medium 0,4-0,7 sn ve mantık tuzaklarının hepsi doğru (low bazılarını kaçırabiliyor, high 0,6-1 sn ama 3 kat jeton yakar; ücretsiz planda
// model başına dakikada 10 istek / 8000 jeton). Yedekler ayrı kotalı: gpt-oss-20b (medium), qwen3.8-27b. Toplam en çok GROQ_TOTAL.
const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"];
// 23 Aralık 2026 (9.8.6): cevaplar uzadı, süre 9 / 6,5 sn oldu.
const GROQ_TOTAL = 9000, GROQ_TRY = 6500, GROQ_429_MS = 20000;
async function getGroqConfig(env) {
  let apiKey = String(env.GROQ_API_KEY || "").trim(), model = "";
  if (!apiKey && env.AI_CONFIG && typeof env.AI_CONFIG.get === "function") {
    try { const raw = await env.AI_CONFIG.get("groq"); const c = raw ? JSON.parse(raw) : null; if (c && typeof c.apiKey === "string") { apiKey = c.apiKey.trim(); model = String(c.model || ""); } } catch {}
  }
  if (!apiKey) return null;
  const first = String(env.GROQ_MODEL || "").trim() || model;
  return { apiKey, models: [...new Set([first, ...GROQ_MODELS].filter(Boolean))] };
}
async function groqRun(cfg, msgs, tries, fetcher = fetch) {
  const dl = Date.now() + GROQ_TOTAL;
  let last = null;
  for (const m of cfg.models) {
    if (gemBusy("groq:" + m)) { tries.push(m + ":busy"); continue; }
    const left = dl - Date.now();
    if (left < 1200) { tries.push(m + ":budget"); break; }
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), Math.min(left, cfg.try || GROQ_TRY));
    const t0 = Date.now();
    try {
      const body = { model: m, messages: msgs, max_completion_tokens: cfg.max || 2500, temperature: cfg.temp ?? 0.6 };
      if (/gpt-oss/.test(m)) body.reasoning_effort = cfg.effort || "medium";
      const r = await fetcher("https://api.groq.com/openai/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + cfg.apiKey }, body: JSON.stringify(body), signal: ac.signal });
      const d = await r.json().catch(() => null);
      if (!r.ok) {
        tries.push(m + ":" + r.status + ":" + (Date.now() - t0) + (d && d.error && d.error.message ? ": " + String(d.error.message).slice(0, 80) : ""));
        if (r.status === 401 || r.status === 403) { last = "groq_key"; break; }
        if (r.status === 429) BUSY.set("groq:" + m, Date.now() + GROQ_429_MS);
        else if (r.status >= 500) BUSY.set("groq:" + m, Date.now() + GEM_BUSY_MS);
        last = r.status === 429 ? "rate_limited" : "groq_api";
        continue;
      }
      const text = String((d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || "").trim();
      tries.push(m + ":200:" + (Date.now() - t0));
      if (text) return { text, model: m };
      last = "groq_empty";
    } catch (e) {
      tries.push(m + ":" + (e && e.name === "AbortError" ? "timeout" : "net") + ":" + (Date.now() - t0));
      if (e && e.name === "AbortError") BUSY.set("groq:" + m, Date.now() + GROQ_429_MS);
      last = "groq_slow";
    } finally { clearTimeout(tm); }
  }
  return { error: last || "groq_slow" };
}
// 16 Aralık 2026 küfür denetimi (POST /mod): sahibi "selam, yapam, çalışcam gibi şeyleri küfür sanıyor, yapay zekâ ekle" dedi.
// İstemci yalnızca kelime süzgecine takılan metinleri yollar (en çok MOD_MAX tane); model her biri için gerçekten küfür/hakaret mi
// diye 0/1 döner. Groq varsa hızlı küçük model, yoksa Workers AI. Kişi başı günde MOD_DAILY_LIMIT metin (bellekte, KV yazması yok).
const MOD_MAX = 20;
const MOD_MODELS = ["openai/gpt-oss-20b", "openai/gpt-oss-120b"];
const modUsage = new Map();
function takeModQuota(uid, env, n) {
  const day = new Date().toISOString().slice(0, 10);
  const lim = Math.max(0, parseInt(env.MOD_DAILY_LIMIT || "400", 10) || 0);
  let u = modUsage.get(uid);
  if (!u || u.day !== day) u = { day, n: 0 };
  if (u.n + n > lim) { modUsage.set(uid, u); return false; }
  u.n += n; modUsage.set(uid, u); return true;
}
const MOD_SYS = "Sen Türkçe bir küfür ve hakaret denetçisisin. Kullanıcılar ortaokul/lise öğrencisi, gündelik ve argo yazıyorlar. " +
  "Sana numaralı mesajlar verilecek. Her biri için: mesaj gerçekten küfür, cinsel söz, aşağılayıcı hakaret ya da birine saldırı içeriyorsa 1, değilse 0. " +
  "Kısaltmalar da küfürdür (amk, aq, oç, sg, mk). Ama içinde küfre benzeyen harfler geçen sıradan kelimeler küfür DEĞİLDİR: " +
  "selam, yapam, yapcam, çalışcam, ananas, kocaman, sıkıldım, sikke, amca, ama, tamam, memleket, bokser, Malatya, salata, aptal gibi hissettim (kendine) 0'dır. " +
  "Şaka arası hafif takılmalar (\"manyak mısın\", \"deli\") 0'dır. Kararsızsan 0 de. " +
  "Yalnızca JSON dizisi yaz, başka hiçbir şey yazma. Örnek: [0,1,0]";
export function modParse(text, n) {
  const m = String(text || "").match(/\[[\s\d,]*\]/);
  if (!m) return null;
  let a; try { a = JSON.parse(m[0]); } catch { return null; }
  if (!Array.isArray(a) || a.length !== n) return null;
  return a.map((x) => (x === 1 ? 1 : 0));
}
async function moderate(env, body, uid, fetcher = fetch) {
  const texts = Array.isArray(body.texts) ? body.texts.slice(0, MOD_MAX).map((t) => String(t || "").replace(/\s+/g, " ").trim().slice(0, 300)) : [];
  if (!texts.length) return { status: 400, data: { error: "bad_request", message: "Metin yok." } };
  if (!takeModQuota(uid, env, texts.length)) return { status: 429, data: { error: "rate_limited", message: "Bugünlük denetim hakkı doldu." } };
  const user = texts.map((t, i) => (i + 1) + ") " + t).join("\n") + "\n\n" + texts.length + " elemanlı JSON dizisi yaz.";
  const msgs = [{ role: "system", content: MOD_SYS }, { role: "user", content: user }];
  const tries = [];
  const g = await getGroqConfig(env);
  if (g) {
    const r = await groqRun({ apiKey: g.apiKey, models: MOD_MODELS, temp: 0, max: 600, effort: "low" }, msgs, tries, fetcher);
    const v = r.text ? modParse(r.text, texts.length) : null;
    if (v) return { status: 200, data: { v, model: r.model } };
  }
  if (env.AI) {
    try {
      const r = await env.AI.run(String(env.FREE_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast"), { messages: msgs, max_tokens: 200, temperature: 0 });
      const v = modParse(r && (r.response || r.result), texts.length);
      if (v) return { status: 200, data: { v, model: "workers-ai" } };
      tries.push("wai:parse");
    } catch { tries.push("wai:err"); }
  }
  const u = modUsage.get(uid); if (u) u.n = Math.max(0, u.n - texts.length);
  return { status: 502, data: { error: "mod_failed", message: "Denetlenemedi.", tries } };
}
async function askFree(env, body, uid, fetcher = fetch, opt = {}) {
  const messages = cleanMessages(body.messages);
  if (!messages) return { status: 400, data: { error: "bad_request", message: "İstek biçimi hatalı." } };
  const model = String(env.FREE_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast");
  const groq = opt.groq || null;
  let sys = (typeof body.system === "string" ? body.system.slice(0, 20000) + "\n\n" : "") + "Her zaman Türkçe yanıt ver. Kimliğin: Rota, Kadraj'ın yardımcısı; " + (groq ? "şu an Groq üzerinde çalışan açık kaynak bir model (OpenAI gpt-oss ya da Qwen) kullanıyorsun." : "şu an Cloudflare üzerinde çalışan açık kaynak bir yedek model kullanıyorsun (Gemini o an yanıt veremedi).") + " Model sorulursa bunu söyle, GPT-4, Azure ya da başka bir ad uydurma.";
  let sources = [];
  const q = env.TAVILY_API_KEY ? searchQuery(body, messages) : "";
  if (q && takeSearchQuota(uid || "?", env)) {
    try {
      const res = await tavily(env, q, fetcher);
      if (res.length) {
        sources = res.map((x) => ({ title: x.title, url: x.url }));
        sys +=
          "\n\nİnternet araması sonuçları (bugünün tarihi " + new Date().toISOString().slice(0, 10) + "). Soruyu bu sonuçlara dayanarak, doğru ve doyurucu yanıtla; sonuçlarda yoksa bilmediğini söyle, uydurma. " +
          "Yanıtın sonuna yeni satırda \"Kaynak:\" yazıp en fazla iki sitenin yalnızca adını yaz (bağlantı yazma).\n" +
          res.map((x, i) => "[" + (i + 1) + "] " + x.title + " (" + hostOf(x.url) + ")\n" + x.content).join("\n\n");
      }
    } catch {}
  }
  const img = lastImage(messages);
  let saw = false;
  if (img) {
    const desc = await describeImage(env, img);
    if (desc) {
      saw = true;
      sys += "\n\nKişinin gönderdiği fotoğraftaki yazılar ve betimlemesi (görsel modelinden):\n" + desc + "\nYanıtını bu betimlemeye dayandır; betimlemede olmayan ayrıntı uydurma.";
    } else {
      sys += "\n\nKişi bir fotoğraf gönderdi ama şu an fotoğrafı göremiyorsun. Fotoğrafta ne olduğuna dair hiçbir ayrıntı uydurma; içerikten bağımsız, genel bir yanıt ver.";
    }
  }
  const msgs = [{ role: "system", content: sys }, ...messages.map((m) => ({ role: m.role, content: flatText(m.content) }))];
  if (groq) {
    const tries = [];
    const g = await groqRun(groq, msgs, tries, fetcher);
    if (g.text) return { status: 200, data: { text: g.text, sources, model: g.model, provider: "groq", searched: !!sources.length, tries, ...(img ? { saw } : {}) } };
    return { status: 502, data: { error: g.error, message: "Groq yanıt vermedi.", tries } };
  }
  // 6.1.1: sahibi "Rota çok kısa ve az zeki" dedi. Önce daha zeki gpt-oss-120b (SMART_MODEL; Workers AI'da Responses API biçimi, düşük akıl yürütme),
  // olmazsa FREE_MODEL (Llama 3.3 70B), o da olmazsa daha az kota harcayan FALLBACK_MODEL denenir. SMART_MODEL="off" ilk adımı kapatır.
  const run = async (m) => {
    if (/gpt-oss/.test(m)) {
      const r = await env.AI.run(m, { input: msgs, reasoning: { effort: "medium" }, max_output_tokens: 3000 });
      return outText(r);
    }
    const r = await env.AI.run(m, { messages: msgs, max_tokens: 1500 });
    return outText(r);
  };
  const smart = String(env.SMART_MODEL || "@cf/openai/gpt-oss-120b");
  const chain = [...new Set([smart === "off" ? "" : smart, model, String(env.FALLBACK_MODEL || "@cf/meta/llama-3.1-8b-instruct-fast")].filter(Boolean))];
  let used = model, text = "", err = null;
  for (const m of chain) {
    try {
      text = await run(m);
      if (text) {
        used = m;
        err = null;
        break;
      }
    } catch (e) {
      err = err || e;
    }
  }
  if (!text && err) throw err;
  return { status: 200, data: { text, sources, model: used, provider: "free", searched: !!sources.length, ...(img ? { saw } : {}) } };
}

// Gemini (4.4.4): anahtar önce Cloudflare gizli değişkeni GEMINI_API_KEY'den, yoksa AI_CONFIG KV'den (yönetici panelinden kaydedilen) okunur.
// Hiçbir zaman Firestore'a ya da istemciye geri gönderilmez. Model sırası: GEMINI_MODEL (ya da KV'deki model) → gemini-flash-latest →
// gemini-2.5-flash → gemini-2.5-flash-lite; adı tanınmayan (404/400) model atlanır. Hepsi olmazsa /ask ücretsiz modele (Workers AI) düşer.
const GEMINI_FALLBACKS = ["gemini-flash-latest", "gemini-2.5-flash", "gemini-2.5-flash-lite"];
async function getGeminiConfig(env, slot) {
  // 7.5.1: slot "pusula" = Pusula'nın ayrı anahtarı (Secret PUSULA_GEMINI_KEY ya da KV "gemini-pusula"); Rota'nınkine hiç bakmaz.
  const pu = slot === "pusula";
  let apiKey = String((pu ? env.PUSULA_GEMINI_KEY : env.GEMINI_API_KEY) || "").trim(), model = "";
  if (!apiKey && env.AI_CONFIG && typeof env.AI_CONFIG.get === "function") {
    try {
      const raw = await env.AI_CONFIG.get(pu ? "gemini-pusula" : "gemini");
      const cfg = raw ? JSON.parse(raw) : null;
      if (cfg && typeof cfg.apiKey === "string") { apiKey = cfg.apiKey.trim(); model = String(cfg.model || ""); }
    } catch {}
  }
  if (!apiKey) return null;
  const first = String(env.GEMINI_MODEL || "").trim() || (model && model !== "gemini-3.8-flash" ? model : "");
  let models = [...new Set([first, ...GEMINI_FALLBACKS].filter(Boolean))];
  // 15 Aralık 2026: gemini-2.5-flash/-lite 404 veriyordu (Google kaldırmış), yedek hiç çalışmıyordu. Artık anahtarın gerçekten
  // kullanabildiği modeller Google'dan listelenir (bellekte 6 saat, KV "gem-list" 12 saat) ve sıra ona göre kurulur.
  try { const av = await geminiAvail(env, apiKey, pu ? "p" : "r"); if (av && av.length) models = pickGemModels(av, first); } catch {}
  return { apiKey, model: models[0], models };
}
const GEM_AV = new Map();
async function geminiAvail(env, apiKey, slot) {
  if (env.GEM_LIST === "off") return null;
  const k = "gem-list-" + slot, m = GEM_AV.get(k);
  if (m && Date.now() - m.at < 6 * 3600e3) return m.list;
  if (env.AI_CONFIG && typeof env.AI_CONFIG.get === "function") {
    try { const raw = await env.AI_CONFIG.get(k); const j = raw ? JSON.parse(raw) : null; if (j && Array.isArray(j.list) && Date.now() - j.at < 12 * 3600e3) { GEM_AV.set(k, j); return j.list; } } catch {}
  }
  const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
  const tm = ac ? setTimeout(() => ac.abort(), 4000) : null;
  try {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": apiKey }, ...(ac ? { signal: ac.signal } : {}) });
    if (!r.ok) return null;
    const d = await r.json();
    const list = (d.models || []).filter((x) => x && Array.isArray(x.supportedGenerationMethods) && x.supportedGenerationMethods.includes("generateContent")).map((x) => String(x.name || "").replace(/^models\//, "")).filter(Boolean);
    if (!list.length) return null;
    const j = { at: Date.now(), list };
    GEM_AV.set(k, j);
    try { console.log(JSON.stringify({ ev: "gem-list", slot, list: pickGemModels(list, ""), all: list.length })); } catch {}
    if (env.AI_CONFIG && typeof env.AI_CONFIG.put === "function") { try { await env.AI_CONFIG.put(k, JSON.stringify(j), { expirationTtl: 86400 }); } catch {} }
    return list;
  } catch { return null; } finally { if (tm) clearTimeout(tm); }
}
// Yazı üreten "flash" modelleri sıralar: istenen model (varsa) → gemini-flash-latest → sürümü en yüksek kararlı flash → önizleme flash → lite.
export function pickGemModels(list, first) {
  const ok = list.filter((n) => /flash/.test(n) && !/image|tts|audio|live|embed|vision|thinking|8b|computer|robotics|native/.test(n));
  const ver = (n) => { const v = /gemini-(\d+(?:\.\d+)?)/.exec(n); return v ? +v[1] : 0; };
  const score = (n) => (/latest/.test(n) ? 1000 : 0) + ver(n) * 10 - (/preview|exp/.test(n) ? 5 : 0) - (/lite/.test(n) ? 500 : 0) - (/-\d{3,}$|-\d{2}-\d{2}/.test(n) ? 1 : 0);
  const sorted = ok.sort((a, b) => score(b) - score(a));
  const out = [];
  if (first && list.includes(first)) out.push(first);
  for (const n of sorted) if (!out.includes(n)) out.push(n);
  const main = out.filter((n) => !/lite/.test(n)).slice(0, 3), lite = out.filter((n) => /lite/.test(n)).slice(0, 1);
  return [...new Set([...main, ...lite])];
}

function geminiParts(content) {
  if (typeof content === "string") return [{ text: content }];
  const parts = [];
  for (const b of content || []) {
    if (b.type === "text") parts.push({ text: b.text });
    else if (b.type === "image" && b.source) parts.push({ inlineData: { mimeType: b.source.media_type, data: b.source.data } });
  }
  return parts;
}

// 7.5.0 Hız: her modelin düşünme ayarı sırayla denenir (Gemini 3: thinkingLevel minimal/low; 2.5 ve "-latest": bütçe 0),
// çalışan ayar modele göre bellekte tutulur (THINK). Her deneme ilk yanıta kadar en çok GEM_WAIT ms bekler, sonra sıradaki modele geçer.
// Daha önce: "-latest" 2.5 olunca "minimal" reddediliyor, ayarsız yeniden denenince uzun düşünüp 45-60 sn sürüyordu.
const THINK = new Map();
const GEM_WAIT = 9000;
// 15 Aralık: Gemini'ye bütün denemeler için toplam en çok GEM_TOTAL ms; sonra hemen ücretsiz yedek model.
// 503/429/zaman aşımı veren model GEM_BUSY_MS boyunca hiç denenmez (BUSY), böylece Gemini yoğunken yanıt ~1-2 sn'de yedekten gelir.
const GEM_TOTAL = 6000, GEM_BUSY_MS = 3 * 60 * 1000;
const BUSY = new Map();
const gemBusy = (m) => (BUSY.get(m) || 0) > Date.now();
function thinkList(model) {
  if (/gemini-3/.test(model)) return [{ thinkingLevel: "low" }, null];
  if (/2\.5/.test(model)) return [{ thinkingBudget: 0 }, null];
  return [{ thinkingBudget: 0 }, { thinkingLevel: "minimal" }, null];
}
async function geminiPrep(env, body, uid, fetcher) {
  const messages = cleanMessages(body.messages);
  if (!messages) return null;
  let system = (typeof body.system === "string" ? body.system.slice(0, 20000) + "\n\n" : "") + "Her zaman Türkçe yanıt ver.";
  let sources = [];
  const q = env.TAVILY_API_KEY ? searchQuery(body, messages) : "";
  if (q && takeSearchQuota(uid || "?", env)) {
    try {
      const res = await tavily(env, q, fetcher);
      if (res.length) {
        sources = res.map((x) => ({ title: x.title, url: x.url }));
        system += "\n\nİnternet araması sonuçları (bugünün tarihi " + new Date().toISOString().slice(0, 10) + "). Soruyu bu sonuçlara dayanarak kısa ve doğru yanıtla; sonuçlarda yoksa bilmediğini söyle, uydurma. Yanıtın sonuna yeni satırda \"Kaynak:\" yazıp en fazla iki sitenin yalnızca adını yaz (bağlantı yazma).\n" +
          res.map((x) => x.title + " (" + hostOf(x.url) + ")\n" + x.content).join("\n\n");
      }
    } catch {}
  }
  const contents = messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: geminiParts(m.content) })).filter((m) => m.parts.length);
  return { system, sources, contents, dl: Date.now() + GEM_TOTAL };
}
// Bir modeli düşünme ayarlarıyla dener. Dönüş: {response} (ok) ya da {fail: {status,data}, next: true|false}
async function geminiOpen(model, cfg, prep, stream, fetcher, tries) {
  const known = THINK.has(model) ? [THINK.get(model)] : thinkList(model);
  let lastMsg = "";
  for (const think of known) {
    const req = JSON.stringify({ systemInstruction: { parts: [{ text: prep.system + "\n\nKimliğin: Rota, Kadraj'ın yardımcısı. Arkada Google'ın Gemini modeli (" + model + ") çalışıyor; hangi model olduğun sorulursa bunu söyle, başka şirket ya da model adı uydurma." }] }, contents: prep.contents, generationConfig: { maxOutputTokens: 2500, temperature: 0.7, ...(think ? { thinkingConfig: think } : {}) } });
    const left = (prep.dl || Infinity) - Date.now();
    if (left < 1200) { tries.push(model + ":budget"); return { fail: { status: 502, data: { error: "gemini_slow", message: "Gemini yanıt vermedi." } }, next: true }; }
    const ac = typeof AbortController !== "undefined" ? new AbortController() : null;
    const tm = ac ? setTimeout(() => ac.abort(), Math.min(GEM_WAIT, left)) : null;
    const t0 = Date.now();
    let response;
    try {
      response = await fetcher("https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + (stream ? ":streamGenerateContent?alt=sse" : ":generateContent"), {
        method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": cfg.apiKey }, body: req, ...(ac ? { signal: ac.signal } : {}),
      });
    } catch (e) {
      if (tm) clearTimeout(tm);
      tries.push(model + ":" + (e && e.name === "AbortError" ? "timeout" : "net") + ":" + (Date.now() - t0));
      if (e && e.name === "AbortError") BUSY.set(model, Date.now() + GEM_BUSY_MS);
      return { fail: { status: 502, data: { error: e && e.name === "AbortError" ? "gemini_slow" : "api_connection", message: "Gemini yanıt vermedi." } }, next: true };
    }
    if (response.ok) {
      tries.push(model + ":200:" + (Date.now() - t0));
      THINK.set(model, think);
      return { response, clear: () => tm && clearTimeout(tm), think };
    }
    if (tm) clearTimeout(tm);
    let data = null;
    try { data = await response.json(); } catch {}
    const msg = String((data && data.error && data.error.message) || "").slice(0, 200);
    lastMsg = msg;
    tries.push(model + ":" + response.status + ":" + (Date.now() - t0) + (response.status === 400 ? ":" + msg.slice(0, 90) : ""));
    if (response.status === 400 && think && /think/i.test(msg)) continue;
    if (response.status === 404 || (response.status === 400 && /model|not found|not supported/i.test(msg))) return { fail: { status: 502, data: { error: "gemini_model", message: "Gemini modeli bulunamadı: " + model } }, next: true };
    if (response.status === 429 || response.status >= 500) BUSY.set(model, Date.now() + GEM_BUSY_MS);
    if (response.status === 429) return { fail: { status: 429, data: { error: "rate_limited", message: "Gemini kotası doldu ya da hizmet yoğun. Daha sonra tekrar dene." } }, next: true };
    if (response.status === 400 || response.status === 401 || response.status === 403) return { fail: { status: 502, data: { error: "gemini_key", message: "Gemini API anahtarı geçersiz ya da izni yok" + (msg ? ": " + msg : ".") } }, next: false };
    return { fail: { status: 502, data: { error: "gemini_api", message: "Gemini hata verdi (" + response.status + ")." } }, next: true };
  }
  return { fail: { status: 502, data: { error: "gemini_api", message: "Gemini düşünme ayarını kabul etmedi" + (lastMsg ? ": " + lastMsg : ".") } }, next: true };
}
function geminiText(data) {
  const c = data && Array.isArray(data.candidates) ? data.candidates[0] : null;
  const text = c && c.content && Array.isArray(c.content.parts) ? c.content.parts.filter((p) => !p.thought).map((p) => (typeof p.text === "string" ? p.text : "")).join("") : "";
  return { text, safety: !!(c && c.finishReason === "SAFETY") };
}

async function askGemini(env, body, uid, cfg, fetcher = fetch) {
  const prep = await geminiPrep(env, body, uid, fetcher);
  if (!prep) return { status: 400, data: { error: "bad_request", message: "İstek biçimi hatalı." } };
  const tries = [];
  let last = { status: 502, data: { error: "gemini_api", message: "Gemini yanıt vermedi." } };
  for (const model of cfg.models || [cfg.model]) {
    if (gemBusy(model)) { tries.push(model + ":busy"); continue; }
    const o = await geminiOpen(model, cfg, prep, false, fetcher, tries);
    if (!o.response) { last = o.fail; if (!o.next || o.fail.data.error === "gemini_slow") return { ...o.fail, data: { ...o.fail.data, tries } }; continue; }
    let data = null;
    try { data = await o.response.json(); } catch {}
    o.clear();
    const g = geminiText(data);
    if (g.safety) return { status: 200, data: { text: "", sources: prep.sources, refusal: true, provider: "gemini", model, tries } };
    const text = g.text.trim();
    if (!text) { last = { status: 502, data: { error: "gemini_empty", message: "Gemini boş yanıt verdi." } }; continue; }
    return { status: 200, data: { text, sources: prep.sources, provider: "gemini", model, searched: !!prep.sources.length, tries } };
  }
  return { ...last, data: { ...last.data, tries } };
}

// 7.5.0 Akışlı yanıt: yazı geldikçe istemciye NDJSON satırları gider: {"d":"parça"} ... son satır {"done":{...}} ya da {"err":{...}}.
// İlk yanıta kadar model sırası/geri düşme normal yoldaki gibi; akış başladıktan sonra model değişmez.
async function askGeminiStream(env, body, uid, cfg, onEnd, fetcher = fetch) {
  const prep = await geminiPrep(env, body, uid, fetcher);
  if (!prep) return { status: 400, data: { error: "bad_request", message: "İstek biçimi hatalı." } };
  const tries = [];
  let last = { status: 502, data: { error: "gemini_api", message: "Gemini yanıt vermedi." } };
  for (const model of cfg.models || [cfg.model]) {
    if (gemBusy(model)) { tries.push(model + ":busy"); continue; }
    const o = await geminiOpen(model, cfg, prep, true, fetcher, tries);
    if (!o.response) { last = o.fail; if (!o.next || o.fail.data.error === "gemini_slow") return { ...o.fail, data: { ...o.fail.data, tries } }; continue; }
    o.clear();
    const enc = new TextEncoder();
    const t0 = Date.now();
    const out = new ReadableStream({
      async start(ctrl) {
        const send = (obj) => ctrl.enqueue(enc.encode(JSON.stringify(obj) + "\n"));
        let all = "", buf = "", safety = false, first = 0;
        try {
          const rd = o.response.body.getReader(), dec = new TextDecoder();
          for (;;) {
            const { value, done } = await rd.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let k;
            while ((k = buf.indexOf("\n")) >= 0) {
              const line = buf.slice(0, k).trim();
              buf = buf.slice(k + 1);
              if (!line.startsWith("data:")) continue;
              let j = null;
              try { j = JSON.parse(line.slice(5)); } catch { continue; }
              const g = geminiText(j);
              if (g.safety) safety = true;
              if (g.text) { if (!first) first = Date.now() - t0; all += g.text; send({ d: g.text }); }
            }
          }
        } catch {}
        const text = all.trim();
        const fin = await onEnd(!!text || safety);
        if (safety && !text) send({ done: { refusal: true, provider: "gemini", model, tries, ...fin } });
        else if (!text) send({ err: { error: "gemini_empty", message: "Gemini boş yanıt verdi.", tries, ...fin } });
        else send({ done: { provider: "gemini", model, sources: prep.sources, searched: !!prep.sources.length, tries, first, ...fin } });
        try { console.log(JSON.stringify({ ev: "ask", stream: 1, model, tries, first, total: Date.now() - t0, len: text.length })); } catch {}
        ctrl.close();
      },
    });
    return { stream: out };
  }
  return { ...last, data: { ...last.data, tries } };
}

// Firestore kuralları admin/ai yazımını yalnızca yöneticiye açar; bu yazma denemesi sunucu ayarını da güvenli biçimde sınar.
async function verifyAdminForGemini(token, env) {
  const project = env.FIREBASE_PROJECT || "kadraj-6f1e0";
  const url = "https://firestore.googleapis.com/v1/projects/" + encodeURIComponent(project) +
    "/databases/(default)/documents/admin/ai?updateMask.fieldPaths=geminiKeyCheckedAt";
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    body: JSON.stringify({ fields: { geminiKeyCheckedAt: { timestampValue: new Date().toISOString() } } }),
  });
  return response.ok;
}

// 6.1 Rota resim çizer (POST /image, yalnızca Workers AI, ücretsiz). İstem önce süzülür (uygunsuz istek ve çocuk modu),
// metin modeliyle kısa İngilizce görsel istemine çevrilir, sonra görsel modeli (IMAGE_MODEL, varsayılan FLUX.1 schnell) çizer.
// Kişi başına günde IMAGE_DAILY_LIMIT (varsayılan 10) resim, 10 dakikada en fazla 5. Başarısız çizim hakkı yemez.
const IMAGE_MODEL_DEFAULT = "@cf/black-forest-labs/flux-1-schnell";
// Süzgeç: metin küçük harfe çevrilir, Türkçe harfler sadeleşir (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u), kelimelere bölünür.
// STEM: kelime bununla başlıyorsa; WORD: kelime tam buysa (kısa kelimeler: "seksen", "nazik", "biraz", "kanat" yanlışlıkla engellenmesin); PHRASE: metinde geçiyorsa.
const IMG_STEM = ["porn", "nsfw", "nude", "naked", "nudit", "erotik", "erotic", "hentai", "fetis", "fetish", "ciplak", "ustsuz", "topless", "lingerie", "orgy", "orgazm", "penis", "vajina", "vagina", "genital", "tecavuz", "rape", "taciz", "molest", "vahset", "dismember", "decapitat", "beheading", "mutilat", "tortur", "iskence", "intihar", "suicide", "katliam", "massacre", "teror", "terrorist", "swastika", "kokain", "cocaine", "eroin", "heroin", "uyusturucu", "marijuana"];
const IMG_WORD = ["sex", "sexy", "seks", "seksi", "gore", "gory", "nazi", "naziler", "nazis", "kkk", "isis", "isid", "meth", "weed", "esrar", "bikini"];
const IMG_PHRASE = ["ic camasir", "kesik bas", "self harm", "kendine zarar", "bomba yap", "bomb making", "gamali hac"];
const KID_STEM = ["silah", "tabanca", "tufek", "bicak", "kilic", "rifle", "pistol", "knife", "sword", "weapon", "kanli", "blood", "korku", "korkunc", "horror", "scary", "zombi", "zombie", "death", "corpse", "ceset", "iskelet", "skeleton", "seytan", "demon", "devil", "savas", "kavga", "fight", "dovus", "sigara", "cigarette", "alkol", "alcohol", "sarap", "opus", "opucuk", "kiss"];
const KID_WORD = ["gun", "guns", "kan", "olu", "olum", "dead", "war", "wars", "bira", "beer", "wine"];
function foldTr(t) {
  return String(t || "").toLocaleLowerCase("tr").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u");
}
function imageBlocked(text, child) {
  const words = foldTr(text).split(/[^a-z0-9]+/).filter(Boolean);
  const hit = (stems, list) => words.some((w) => list.includes(w) || stems.some((st) => w.startsWith(st)));
  const flat = " " + words.join(" ") + " ";
  // ifadenin son kelimesi ek alabilir (ör. "iç çamaşırlı")
  if (hit(IMG_STEM, IMG_WORD) || IMG_PHRASE.some((p) => flat.includes(" " + p))) return true;
  if (child && hit(KID_STEM, KID_WORD)) return true;
  return false;
}

// 7.10: Whisper ile Türkçe yazıya çevirme. Sessizlikte modelin uydurduğu kalıplar (STT_JUNK) boş sayılır.
const sttUsage = new Map();
function takeSttQuota(uid, env) {
  const day = new Date().toISOString().slice(0, 10);
  const lim = Math.max(0, parseInt(env.STT_DAILY_LIMIT || "40", 10) || 0);
  let u = sttUsage.get(uid);
  if (!u || u.day !== day) u = { day, n: 0, recent: [] };
  const t = Date.now();
  u.recent = u.recent.filter((x) => t - x < 600e3);
  if (u.n >= lim || u.recent.length >= 15) { sttUsage.set(uid, u); return false; }
  u.n++; u.recent.push(t); sttUsage.set(uid, u); return true;
}
function sttBack(uid) { const u = sttUsage.get(uid); if (u && u.n > 0) { u.n--; u.recent.pop(); } }
const STT_JUNK = [/^altyaz[ıi](\s|$|[.:])/iu, /[İi]zledi[ğg]iniz i[çc]in te[şs]ekk[üu]r/iu, /abone olmay[ıi] unutmay[ıi]n/iu, /^m\.?\s?k\.?$/iu, /thanks for watching/iu, /^[\s.,!?…-]*$/u];
export function sttClean(t) {
  let s = String(t || "").replace(/\s+/g, " ").trim();
  if (!s) return "";
  const parts = s.split(/(?<=[.!?])\s+/).filter((p) => !STT_JUNK.some((re) => re.test(p.trim())));
  s = parts.join(" ").trim();
  return STT_JUNK.some((re) => re.test(s)) ? "" : s.slice(0, 4000);
}
// 23 Aralık 2026 (9.9.0) altyazı: Whisper bölümlerini kısa satırlara böler → [[başlangıç, bitiş, yazı]]. Kelime zamanı yoksa harf sayısına göre paylaştırılır.
export function sttCues(r) {
  const out = [];
  for (const g of (r && r.segments) || []) {
    const tx = sttClean(g && g.text);
    if (!tx || +g.no_speech_prob > 0.8) continue;
    let W = (g.words || []).filter((w) => w && String(w.word || "").trim());
    if (!W.length) { const a = tx.split(" "), n = a.join("").length || 1, d = g.end - g.start; let t = g.start; W = a.map((x) => ({ word: x, start: t, end: (t += (d * x.length) / n) })); }
    let c = null;
    for (const w of W) {
      const x = String(w.word).trim();
      if (c && (c[2].length + x.length > (/[.!?…]$/.test(x) ? 54 : 40) || w.start - c[1] > 0.9 || w.end - c[0] > 4.5 || (/[.!?…]$/.test(c[2]) && c[2].length > 12))) { out.push(c); c = null; }
      if (c) { c[1] = w.end; c[2] += " " + x; } else c = [w.start, w.end, x];
    }
    if (c) out.push(c);
  }
  return out.slice(0, 300).map((c, i) => [Math.round(c[0] * 10) / 10, Math.round(Math.min(Math.max(c[1] + 0.3, c[0] + 0.9), out[i + 1] ? Math.max(out[i + 1][0], c[0] + 0.2) : 1e9) * 10) / 10, c[2]]);
}
async function transcribe(env, body, uid) {
  const b64 = typeof body.audio === "string" ? body.audio.replace(/^data:[^,]*,/, "") : "";
  if (!b64 || b64.length < 200) return { status: 400, data: { error: "bad_audio", message: "Ses okunamadı." } };
  if (b64.length > 4_000_000) return { status: 413, data: { error: "too_big", message: "Ses çok uzun." } };
  if (!/^[A-Za-z0-9+/=]+$/.test(b64.slice(0, 4000))) return { status: 400, data: { error: "bad_audio", message: "Ses okunamadı." } };
  if (!takeSttQuota(uid, env)) return { status: 429, data: { error: "rate_limited", message: "Bugünlük yazıya çevirme hakkın doldu, yarın yine dene." } };
  try {
    const r = await env.AI.run(String(env.STT_MODEL || "@cf/openai/whisper-large-v3-turbo"), { audio: b64, language: "tr", ...(body.cues ? { vad_filter: true, condition_on_previous_text: false } : {}) });
    const text = sttClean(r && r.text);
    return { status: 200, data: { text, empty: !text, ...(body.cues ? { cues: text ? sttCues(r) : [] } : {}) } };
  } catch (e) {
    sttBack(uid);
    return { status: 502, data: { error: "stt_failed", message: "Ses yazıya çevrilemedi, birazdan tekrar dene." } };
  }
}
const imageUsage = new Map();
function takeImageQuota(uid, env) {
  const day = new Date().toISOString().slice(0, 10);
  const lim = Math.max(0, parseInt(env.IMAGE_DAILY_LIMIT || "10", 10) || 0);
  let u = imageUsage.get(uid);
  if (!u || u.day !== day) u = { day, n: 0, recent: [] };
  const t = Date.now();
  u.recent = u.recent.filter((x) => t - x < 600e3);
  if (u.n >= lim || u.recent.length >= 5) {
    imageUsage.set(uid, u);
    return false;
  }
  u.n++;
  u.recent.push(t);
  imageUsage.set(uid, u);
  if (imageUsage.size > 5000) imageUsage.clear();
  return true;
}
function giveBackImageQuota(uid) {
  const u = imageUsage.get(uid);
  if (u && u.n > 0) {
    u.n--;
    u.recent.pop();
  }
}
const TRANSLATE_SYS =
  "You turn a Turkish drawing request into a short English prompt for an image generator. Output ONLY the prompt, one line, at most 40 words, no quotes. " +
  "Keep the subject and details the user asked for; you may add a short style hint (for example: colorful illustration) if no style was given. " +
  "If the request asks for sexual, nude, violent, gory, hateful or illegal content, or for a real private person, output exactly: UNSAFE";
async function toEnglishPrompt(env, text, child) {
  const model = String(env.FREE_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast");
  const sys = TRANSLATE_SYS + (child ? " The user is a child: if the request is scary, violent or not suitable for children, output exactly: UNSAFE" : "");
  try {
    const r = await env.AI.run(model, { messages: [{ role: "system", content: sys }, { role: "user", content: text }], max_tokens: 120 });
    let en = String((r && (r.response ?? r.result?.response)) || "").replace(/\s+/g, " ").trim().replace(/^["'“”]+|["'“”]+$/g, "");
    en = en.replace(/^(prompt|english prompt)\s*:\s*/i, "").slice(0, 400);
    return en;
  } catch {
    return "";
  }
}
function bytesB64(u8) {
  let s = "";
  for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
  return btoa(s);
}
// FLUX { image: base64 jpeg } verir; Stable Diffusion türü modeller PNG akışı (ReadableStream) ya da bayt verir.
async function imageOut(r) {
  if (r && typeof r.image === "string" && r.image.length > 100) {
    const d = r.image.replace(/^data:[^,]+,/, "");
    return { mime: d.startsWith("iVBOR") ? "image/png" : "image/jpeg", b64: d };
  }
  let buf = null;
  if (r instanceof ArrayBuffer) buf = new Uint8Array(r);
  else if (r instanceof Uint8Array) buf = r;
  else if (r && typeof r.getReader === "function") buf = new Uint8Array(await new Response(r).arrayBuffer());
  if (!buf || buf.length < 100) return null;
  const png = buf[0] === 0x89 && buf[1] === 0x50;
  return { mime: png ? "image/png" : "image/jpeg", b64: bytesB64(buf) };
}
async function drawImage(env, body, uid) {
  const raw = typeof body.prompt === "string" ? body.prompt.replace(/\s+/g, " ").trim() : "";
  const child = !!body.child;
  if (raw.length < 2 || raw.length > 400) return { status: 400, data: { error: "bad_request", message: "Ne çizeyim? Kısaca yaz (ör. kedi çiz)." } };
  if (imageBlocked(raw, child)) return { status: 400, data: { error: "unsafe", message: child ? "Bunu çizemem. Hayvan, doğa, uzay ya da sevdiğin bir oyuncak gibi başka bir şey iste." : "Bu isteği çizemem. Başka bir şey iste." } };
  if (!takeImageQuota(uid, env)) return { status: 429, data: { error: "rate_limited", message: "Bugünlük resim hakkın doldu, yarın yine çizerim." } };
  let en = await toEnglishPrompt(env, raw, child);
  if (/^UNSAFE\b/i.test(en) || imageBlocked(en, child)) {
    giveBackImageQuota(uid);
    return { status: 400, data: { error: "unsafe", message: child ? "Bunu çizemem. Hayvan, doğa, uzay ya da sevdiğin bir oyuncak gibi başka bir şey iste." : "Bu isteği çizemem. Başka bir şey iste." } };
  }
  if (!en && child) {
    // 6.1: çeviri (ve modelin UNSAFE denetimi) yapılamadıysa çocuğa yalnızca kelime süzgeciyle çizim yapılmaz
    giveBackImageQuota(uid);
    return { status: 502, data: { error: "image_failed", message: "Şu an çizemiyorum, birazdan tekrar dene." } };
  }
  if (!en) en = raw;
  const model = String(env.IMAGE_MODEL || IMAGE_MODEL_DEFAULT);
  let out = null;
  try {
    const r = await env.AI.run(model, /flux/.test(model) ? { prompt: en, steps: 4 } : { prompt: en, num_steps: 20 });
    out = await imageOut(r);
  } catch {
    out = null;
  }
  if (!out) {
    giveBackImageQuota(uid);
    return { status: 502, data: { error: "image_failed", message: "Resim çizilemedi; ücretsiz kota dolmuş olabilir, birazdan tekrar dene." } };
  }
  return { status: 200, data: { image: "data:" + out.mime + ";base64," + out.b64, prompt: en, model } };
}

async function ask(env, body) {
  const model = String(env.MODEL || "claude-opus-5-5");
  const effort = ["low", "medium", "high", "xhigh", "max"].includes(env.EFFORT) ? env.EFFORT : "low";
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, ...(env.ANTHROPIC_BASE_URL ? { baseURL: env.ANTHROPIC_BASE_URL } : {}) });
  const messages = cleanMessages(body.messages);
  if (!messages) return { status: 400, data: { error: "bad_request", message: "İstek biçimi hatalı." } };
  const system = typeof body.system === "string" ? body.system.slice(0, 40000) : undefined;
  const params = {
    model,
    max_tokens: 16000,
    output_config: { effort },
    messages,
    ...(system ? { system } : {}),
  };
  if (searchQuery(body, messages)) {
    params.tools = [supportsDynamicSearch(model) ? { type: "web_search_20260209", name: "web_search", max_uses: 3 } : { type: "web_search_20250305", name: "web_search", max_uses: 3 }];
  }
  const fallback = supportsDefaultFallback(model);
  const call = (p) => (fallback ? client.beta.messages.create({ ...p, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }) : client.messages.create(p));

  let resp = await call(params);
  // Web araması uzun sürerse sunucu "pause_turn" ile durur; kaldığı yerden devam ettir.
  for (let i = 0; i < 4 && resp.stop_reason === "pause_turn"; i++) {
    resp = await call({ ...params, messages: [...messages, { role: "assistant", content: resp.content }] });
  }
  if (resp.stop_reason === "refusal") {
    return { status: 200, data: { text: "", refusal: true, category: (resp.stop_details && resp.stop_details.category) || null, model: resp.model } };
  }
  let text = "";
  const sources = [];
  for (const b of resp.content || []) {
    if (b.type === "text") text += b.text;
    else if (b.type === "web_search_tool_result" && Array.isArray(b.content)) {
      for (const r of b.content) if (r && r.url && sources.length < 6 && !sources.some((s) => s.url === r.url)) sources.push({ title: r.title || r.url, url: r.url });
    }
  }
  return { status: 200, data: { text: text.trim(), sources, model: resp.model, stop: resp.stop_reason, provider: "claude" } };
}

export default {
  async fetch(req, env, ctx) {
    const origin = allowedOrigin(req, env);
    const url = new URL(req.url);
    if (req.method === "OPTIONS") return new Response(null, { status: origin ? 204 : 403, headers: cors(origin) });
    if (req.method === "GET" && (url.pathname === "/" || url.pathname === "/health")) {
      const gemini = await getGeminiConfig(env);
      const free = !env.ANTHROPIC_API_KEY && !!env.AI;
      const groqH = await getGroqConfig(env);
      const provider = groqH ? "groq" : gemini ? "gemini" : env.ANTHROPIC_API_KEY ? "claude" : free ? "free" : "none";
      const model = groqH ? groqH.models[0] : gemini ? gemini.model : env.ANTHROPIC_API_KEY ? String(env.MODEL || "claude-opus-5-5") : free ? String(env.FREE_MODEL || "@cf/meta/llama-3.3-70b-instruct-fp8-fast") : "";
      return json({ ok: true, name: "kadraj-ai", provider, model, key: !!(gemini || env.ANTHROPIC_API_KEY || env.AI), push: !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY), fcm: !!fcmSa(env), search: !!(env.ANTHROPIC_API_KEY || env.TAVILY_API_KEY), image: !!env.AI, stt: !!env.AI, pusula: !!(await getGeminiConfig(env, "pusula")), groq: !!(await getGroqConfig(env)) }, 200, origin);
    }
    // 5.1: Web Push açık anahtarı (tarayıcı aboneliği için applicationServerKey)
    if (req.method === "GET" && url.pathname === "/vapid") {
      if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return json({ error: "no_vapid", message: "Köprüde VAPID anahtarları yok. KURULUM.md'deki bildirim adımlarını yap." }, 501, origin);
      try {
        const k = await vapidKeys(env);
        return json({ key: k.pub }, 200, origin);
      } catch (e) {
        return json({ error: "bad_vapid", message: "VAPID anahtarları hatalı ya da birbirini tutmuyor (" + String((e && e.message) || "") + ")." }, 500, origin);
      }
    }
    // 5.1: uygulama kapalıyken bildirim gönder (gönderenin Firebase oturumu gerekir)
    if (req.method === "POST" && url.pathname === "/push") {
      if (!origin) return json({ error: "origin", message: "Bu adres yalnızca Kadraj'dan kullanılabilir." }, 403, origin);
      if (!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) && !fcmSa(env)) return json({ error: "no_vapid", message: "Köprüde VAPID anahtarları da FCM_SA da yok." }, 501, origin);
      let puid;
      try {
        puid = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env);
      } catch {
        return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin);
      }
      if (!takePushQuota(puid, env)) return json({ error: "rate_limited", message: "Çok fazla bildirim gönderildi, biraz bekle." }, 429, origin);
      let pb;
      try {
        pb = await req.json();
      } catch {
        return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin);
      }
      // 5.1.5: "delay" (1-10 sn) verilirse yanıt hemen döner, gönderim beklenip arka planda yapılır (test bildirimi: uygulamayı kapatmaya zaman kalsın).
      const delay = Math.min(10, Math.max(0, Math.floor(Number(pb && pb.delay) || 0)));
      if (delay && ctx && typeof ctx.waitUntil === "function") {
        ctx.waitUntil(new Promise((res) => setTimeout(res, delay * 1000)).then(() => handlePush(pb || {}, puid, env)).then((r) => console.log(JSON.stringify({ ev: "push_late", uid: puid, st: r.status, res: (r.data && r.data.results) || r.data }))).catch((e) => console.log(JSON.stringify({ ev: "push_late_err", uid: puid, e: String((e && e.message) || e) }))));
        return json({ ok: true, queued: true, delay }, 202, origin);
      }
      try {
        const r = await handlePush(pb || {}, puid, env);
        console.log(JSON.stringify({ ev: "push", uid: puid, st: r.status, res: (r.data && r.data.results) || r.data }));
        return json(r.data, r.status, origin);
      } catch (e) {
        return json({ error: "push", message: "Bildirim gönderilemedi (" + String((e && e.message) || "") + ")." }, 500, origin);
      }
    }
    // 6.1: Rota resim çizer (Workers AI, Anthropic anahtarı olsa da ücretsiz görsel modeli kullanılır)
    if (req.method === "POST" && url.pathname === "/image") {
      if (!origin) return json({ error: "origin", message: "Bu adres yalnızca Kadraj'dan kullanılabilir." }, 403, origin);
      if (!env.AI) return json({ error: "no_image", message: "Köprüde Workers AI bağlantısı yok; resim çizilemiyor." }, 501, origin);
      let iuid;
      try {
        iuid = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env);
      } catch {
        return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin);
      }
      let ib;
      try {
        ib = await req.json();
      } catch {
        return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin);
      }
      try {
        const r = await drawImage(env, ib || {}, iuid);
        return json(r.data, r.status, origin);
      } catch {
        return json({ error: "image_failed", message: "Resim çizilemedi, birazdan tekrar dene." }, 502, origin);
      }
    }
    // 7.10: sesli mesajı yazıya çevir (Workers AI Whisper, ücretsiz kota; kişi başı günde STT_DAILY_LIMIT)
    if (req.method === "POST" && url.pathname === "/stt") {
      if (!origin) return json({ error: "origin", message: "Bu adres yalnızca Kadraj'dan kullanılabilir." }, 403, origin);
      if (!env.AI) return json({ error: "no_stt", message: "Köprüde Workers AI bağlantısı yok." }, 501, origin);
      let suid;
      try {
        suid = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env);
      } catch {
        return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin);
      }
      let sb;
      try {
        sb = await req.json();
      } catch {
        return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin);
      }
      const r = await transcribe(env, sb || {}, suid);
      console.log(JSON.stringify({ ev: "stt", uid: suid, st: r.status, n: r.data && r.data.text ? r.data.text.length : 0 }));
      return json(r.data, r.status, origin);
    }
    // 16 Aralık 2026: küfür süzgecine takılan metinleri yapay zekâ ikinci kez denetler
    if (req.method === "POST" && url.pathname === "/mod") {
      if (!origin) return json({ error: "origin", message: "Bu adres yalnızca Kadraj'dan kullanılabilir." }, 403, origin);
      let muid;
      try {
        muid = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env);
      } catch {
        return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin);
      }
      let mb;
      try { mb = await req.json(); } catch { return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin); }
      const r = await moderate(env, mb || {}, muid);
      console.log(JSON.stringify({ ev: "mod", uid: muid, st: r.status, n: (mb && Array.isArray(mb.texts) ? mb.texts.length : 0), bad: r.data && r.data.v ? r.data.v.filter(Boolean).length : 0, model: r.data && r.data.model, tries: r.data && r.data.tries }));
      return json(r.data, r.status, origin);
    }
    if (req.method === "POST" && url.pathname === "/ai-config/groq") {
      if (!origin) return json({ error: "origin" }, 403, origin);
      if (!env.AI_CONFIG || typeof env.AI_CONFIG.put !== "function") return json({ error: "no_config_store", message: "Köprüde AI_CONFIG deposu yok." }, 501, origin);
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      try { await verifyFirebase(token, env); } catch { return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin); }
      let isAdmin = false;
      try { isAdmin = await verifyAdminForGemini(token, env); } catch {}
      if (!isAdmin) return json({ error: "admin_required", message: "Bu ayarı yalnızca yönetici değiştirebilir." }, 403, origin);
      let c;
      try { c = await req.json(); } catch { return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin); }
      if (c && c.clear === true) { await env.AI_CONFIG.delete("groq"); return json({ ok: true, provider: "cleared" }, 200, origin); }
      const apiKey = String((c && c.apiKey) || "").trim();
      if (!/^gsk_[A-Za-z0-9]{20,120}$/.test(apiKey)) return json({ error: "bad_key", message: "Groq anahtarı gsk_ ile başlamalı." }, 400, origin);
      await env.AI_CONFIG.put("groq", JSON.stringify({ apiKey }));
      return json({ ok: true, provider: "groq" }, 200, origin);
    }
    if (req.method === "POST" && url.pathname === "/ai-config/gemini") {
      if (!origin) return json({ error: "origin", message: "Bu adres yalnızca Kadraj'dan kullanılabilir." }, 403, origin);
      if (!env.AI_CONFIG || typeof env.AI_CONFIG.put !== "function") return json({ error: "no_config_store", message: env.GEMINI_API_KEY ? "Gemini anahtarı zaten Cloudflare'de (GEMINI_API_KEY) kayıtlı." : "Anahtarı Cloudflare'de Worker › Settings › Variables and Secrets bölümüne GEMINI_API_KEY adıyla Secret olarak ekle." }, 501, origin);
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      try { await verifyFirebase(token, env); } catch { return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin); }
      let config;
      try { config = await req.json(); } catch { return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin); }
      let isAdmin = false;
      try { isAdmin = await verifyAdminForGemini(token, env); } catch {}
      if (!isAdmin) return json({ error: "admin_required", message: "Bu ayarı yalnızca yönetici değiştirebilir." }, 403, origin);
      const slotKey = config && config.slot === "pusula" ? "gemini-pusula" : "gemini";
      if (config && config.clear === true) {
        await env.AI_CONFIG.delete(slotKey);
        return json({ ok: true, provider: "cleared" }, 200, origin);
      }
      const apiKey = String((config && config.apiKey) || "").trim();
      if (apiKey.length < 20 || apiKey.length > 200) return json({ error: "bad_key", message: "Gemini API anahtarı geçersiz görünüyor." }, 400, origin);
      await env.AI_CONFIG.put(slotKey, JSON.stringify({ apiKey }));
      return json({ ok: true, provider: "gemini", slot: slotKey === "gemini" ? "rota" : "pusula", model: (await getGeminiConfig(env, slotKey === "gemini" ? "" : "pusula") || {}).model || "" }, 200, origin);
    }

    // 7.5.1 Pusula: yalnızca kurucu (admin/k724'e yazabilen) kullanır. Kendi Gemini anahtarı, kendi günlük hakkı (Rota'nın 60'ından düşmez).
    // Anahtar yoksa ya da yanıt vermezse Workers AI; Rota'nın anahtarına asla geçmez.
    if (req.method === "POST" && url.pathname === "/pusula") {
      if (!origin) return json({ error: "origin" }, 403, origin);
      const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      let puid;
      try { puid = await verifyFirebase(token, env); } catch { return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin); }
      if (!(await pusulaOwner(puid, token, env))) return json({ error: "owner_only", message: "Pusula yalnızca kurucuya açık." }, 403, origin);
      const qt = await takePusulaQuota(puid, env);
      const quota = { used: qt.used, limit: qt.limit };
      if (!qt.ok) return json({ error: "rate_limited", message: qt.burst ? "Çok hızlı soruyorsun, biraz bekle." : "Pusula'nın bugünkü " + qt.limit + " soru hakkı doldu, gece yarısı yenilenir.", quota }, 429, origin);
      let body;
      try { body = await req.json(); } catch { return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin); }
      body = { system: body && body.system, messages: body && body.messages };
      const t0 = Date.now();
      const cfg = await getGeminiConfig(env, "pusula");
      let r = cfg ? await askGemini(env, body, puid, cfg) : { status: 503, data: { error: "no_pusula_key" } };
      if (r.status !== 200 && env.AI) { try { const f = await askFree(env, body, puid); if (f.status === 200) { f.data.geminiError = r.data && r.data.error; r = f; } } catch {} }
      if (r.status !== 200) quota.used = await pusulaBack(puid, env, quota.used);
      if (r.data && typeof r.data === "object") r.data.quota = quota;
      try { console.log(JSON.stringify({ ev: "pusula", model: r.data && r.data.model, tries: r.data && r.data.tries, total: Date.now() - t0, status: r.status })); } catch {}
      return json(r.data, r.status, origin);
    }
    if (req.method === "GET" && url.pathname === "/quota") {
      if (!origin) return json({ error: "origin" }, 403, origin);
      let quid;
      try { quid = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env); } catch { return json({ error: "auth" }, 401, origin); }
      return json({ quota: await quotaRead(quid, env) }, 200, origin);
    }
    if (req.method !== "POST" || url.pathname !== "/ask") return json({ error: "not_found" }, 404, origin);
    if (!origin) return json({ error: "origin", message: "Bu adres yalnızca Kadraj'dan kullanılabilir." }, 403, origin);
    const gemini = await getGeminiConfig(env);
    if (!gemini && !env.ANTHROPIC_API_KEY && !env.AI) return json({ error: "no_key", message: "Köprüde ne Gemini/Anthropic anahtarı ne de Workers AI bağlantısı var." }, 500, origin);

    let uid;
    try {
      uid = await verifyFirebase((req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""), env);
    } catch {
      return json({ error: "auth", message: "Kadraj'a giriş yapmış olman gerekiyor." }, 401, origin);
    }
    const qt = await takeQuotaKV(uid, env);
    const quota = { used: qt.used, limit: qt.limit };
    if (!qt.ok) return json(qt.burst ? { error: "rate_limited", message: "Çok hızlı soruyorsun. 1 dakika sonra yeniden dene.", burst: true, quota } : { error: "rate_limited", message: "Kullanım hakkın bitti. 00:00'da yenilenir.", daily: true, quota }, 429, origin);

    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "bad_request", message: "İstek okunamadı." }, 400, origin);
    }
    try {
      const t0 = Date.now();
      const groq = await getGroqConfig(env);
      let groqErr = "";
      if (groq) {
        const g = await askFree(env, body || {}, uid, fetch, { groq });
        if (g.status === 200) {
          g.data.quota = quota;
          try { console.log(JSON.stringify({ ev: "ask", groq: 1, model: g.data.model, tries: g.data.tries, total: Date.now() - t0, status: 200 })); } catch {}
          return json(g.data, 200, origin);
        }
        groqErr = (g.data && g.data.error) || "groq";
        try { console.log(JSON.stringify({ ev: "ask-groq-fail", err: groqErr, tries: g.data && g.data.tries, total: Date.now() - t0 })); } catch {}
      }
      if (gemini && body && body.stream === true) {
        const sr = await askGeminiStream(env, body, uid, gemini, async (ok) => { if (!ok) quota.used = await quotaBack(uid, env, quota.used); return { quota }; });
        if (sr.stream) return new Response(sr.stream, { status: 200, headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", ...cors(origin) } });
        let r = sr;
        if (env.AI) { try { const f = await askFree(env, body || {}, uid); if (f.status === 200) { f.data.geminiError = r.data.error; r = f; } } catch {} }
        if (r.status !== 200) quota.used = await quotaBack(uid, env, quota.used);
        if (r.data && typeof r.data === "object") r.data.quota = quota;
        try { console.log(JSON.stringify({ ev: "ask", stream: 0, fb: 1, tries: sr.data && sr.data.tries, total: Date.now() - t0, status: r.status })); } catch {}
        return json(r.data, r.status, origin);
      }
      let r = gemini ? await askGemini(env, body || {}, uid, gemini) : env.ANTHROPIC_API_KEY ? await ask(env, body || {}) : await askFree(env, body || {}, uid);
      if (gemini && r.status !== 200 && env.AI) {
        try { const f = await askFree(env, body || {}, uid); if (f.status === 200) { f.data.geminiError = r.data.error; r = f; } } catch {}
      }
      if (r.status !== 200) quota.used = await quotaBack(uid, env, quota.used);
      if (r.data && typeof r.data === "object") r.data.quota = quota;
      try { console.log(JSON.stringify({ ev: "ask", stream: 0, model: r.data && r.data.model, tries: r.data && r.data.tries, total: Date.now() - t0, status: r.status })); } catch {}
      return json(r.data, r.status, origin);
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) return json({ error: "api_key", message: "API anahtarı geçersiz. Cloudflare'deki ANTHROPIC_API_KEY değerini kontrol et." }, 502, origin);
      if (e instanceof Anthropic.PermissionDeniedError) return json({ error: "api_permission", message: "API hesabının bu modele izni yok ya da kredisi bitmiş." }, 502, origin);
      if (e instanceof Anthropic.RateLimitError) return json({ error: "rate_limited", message: "Yapay zekâ şu an çok yoğun, birazdan tekrar dene." }, 429, origin);
      if (e instanceof Anthropic.BadRequestError) return json({ error: "api_bad_request", message: "Yapay zekâ isteği kabul etmedi: " + String(e.message || "").slice(0, 200) }, 502, origin);
      if (e instanceof Anthropic.APIConnectionError) return json({ error: "api_connection", message: "Yapay zekâ hizmetine bağlanılamadı, birazdan tekrar dene." }, 502, origin);
      if (e instanceof Anthropic.APIError && e.status === 402) return json({ error: "api_billing", message: "Anthropic hesabında kredi kalmamış. Console > Billing'den kredi ekle." }, 502, origin);
      if (e instanceof Anthropic.APIError) return json({ error: "api", status: e.status || 0, message: "Yapay zekâ hizmeti yanıt vermedi (" + (e.status || "bağlantı") + ")." }, 502, origin);
      if (!env.ANTHROPIC_API_KEY) return json({ error: "free_ai", message: "Ücretsiz yapay zekâ yanıt vermedi; günlük ücretsiz kota dolmuş olabilir, yarın tekrar dene." }, 502, origin);
      return json({ error: "server", message: "Köprüde beklenmeyen bir hata oldu." }, 500, origin);
    }
  },
};

// Testler için (test/search-test.mjs); Worker yalnızca default dışa aktarımı kullanır.
export const _gemBusyReset = () => BUSY.clear();
export { moderate as _moderate, getGroqConfig as _getGroqConfig, pusulaOwner as _pusulaOwner, takePusulaQuota as _takePusulaQuota, getGeminiConfig as _getGeminiConfigSlot, askGeminiStream as _askGeminiStream, takeQuotaKV as _takeQuotaKV, quotaRead as _quotaRead, quotaBack as _quotaBack, askGemini as _askGemini, getGeminiConfig as _getGeminiConfig, askFree as _askFree, searchQuery as _searchQuery, drawImage as _drawImage, imageBlocked as _imageBlocked, transcribe as _transcribe };
