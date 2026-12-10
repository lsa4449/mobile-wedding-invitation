import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const encoder = new TextEncoder();

function bytesToBase64(bytes: Uint8Array) { return btoa(String.fromCharCode(...bytes)); }
function base64ToBytes(value: string) { return Uint8Array.from(atob(value), c => c.charCodeAt(0)); }
async function hashPassword(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 310_000 }, key, 256);
  return bytesToBase64(new Uint8Array(bits));
}
function safeEqual(a: string, b: string) { if (a.length !== b.length) return false; let diff = 0; for (let i=0;i<a.length;i++) diff |= a.charCodeAt(i)^b.charCodeAt(i); return diff === 0; }
function publicEntry(row: Record<string, unknown>) { const { password_hash: _, password_salt: __, ...entry } = row; return entry; }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}");
  const secretKey = secretKeys.default ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!secretKey) return json({ error: "서버 설정을 확인해 주세요." }, 500);
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const id = new URL(req.url).pathname.split("/").filter(Boolean).at(-1);
  const hasId = id && id !== "guestbook";

  if (req.method === "GET") {
    const { data, error } = await supabase.from("guestbook_entries").select("id,name,message,created_at,updated_at").eq("is_hidden", false).order("created_at", { ascending: false }).limit(100);
    return error ? json({ error: "방명록을 불러오지 못했어요." }, 500) : json({ entries: data });
  }
  const body = await req.json().catch(() => ({}));
  const password = String(body.password ?? "");
  if (password.length < 4 || password.length > 30) return json({ error: "비밀번호는 4~30자로 입력해 주세요." }, 400);

  if (req.method === "POST") {
    const name = String(body.name ?? "").trim(); const message = String(body.message ?? "").trim();
    if (!name || name.length > 20 || !message || message.length > 300) return json({ error: "이름과 메시지 길이를 확인해 주세요." }, 400);
    const salt = crypto.getRandomValues(new Uint8Array(16)); const password_hash = await hashPassword(password, salt);
    const { data, error } = await supabase.from("guestbook_entries").insert({ name, message, password_salt: bytesToBase64(salt), password_hash }).select().single();
    return error ? json({ error: "방명록을 등록하지 못했어요." }, 500) : json({ entry: publicEntry(data) }, 201);
  }
  if (!hasId) return json({ error: "잘못된 요청이에요." }, 400);
  const { data: existing } = await supabase.from("guestbook_entries").select("*").eq("id", id).single();
  if (!existing) return json({ error: "방명록을 찾을 수 없어요." }, 404);
  const candidate = await hashPassword(password, base64ToBytes(existing.password_salt));
  if (!safeEqual(candidate, existing.password_hash)) return json({ error: "비밀번호가 일치하지 않아요." }, 403);

  if (req.method === "PATCH") {
    const name = String(body.name ?? existing.name).trim();
    const message = String(body.message ?? "").trim();
    if (!name || name.length > 20 || !message || message.length > 300) return json({ error: "이름과 메시지 길이를 확인해 주세요." }, 400);
    const { data, error } = await supabase.from("guestbook_entries").update({ name, message, updated_at: new Date().toISOString() }).eq("id", id).select().single();
    return error ? json({ error: "수정하지 못했어요." }, 500) : json({ entry: publicEntry(data) });
  }
  if (req.method === "DELETE") {
    const { error } = await supabase.from("guestbook_entries").delete().eq("id", id);
    return error ? json({ error: "삭제하지 못했어요." }, 500) : json({ ok: true });
  }
  return json({ error: "지원하지 않는 요청이에요." }, 405);
});
