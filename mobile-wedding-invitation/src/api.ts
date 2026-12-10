export type GuestbookEntry = {
  id: string;
  name: string;
  message: string;
  created_at: string;
  updated_at: string;
};

const endpoint = import.meta.env.VITE_GUESTBOOK_FUNCTION_URL as string | undefined;
const publishableKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const isGuestbookConfigured = Boolean(endpoint && publishableKey);

async function request<T>(path = "", init: RequestInit = {}): Promise<T> {
  if (!endpoint || !publishableKey) throw new Error("방명록 환경변수가 설정되지 않았어요.");
  const response = await fetch(`${endpoint}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      apikey: publishableKey,
      ...init.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? "요청을 처리하지 못했어요.");
  return body as T;
}

export const guestbookApi = {
  list: () => request<{ entries: GuestbookEntry[] }>(),
  create: (data: { name: string; message: string; password: string }) =>
    request<{ entry: GuestbookEntry }>("", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: { name: string; message: string; password: string }) =>
    request<{ entry: GuestbookEntry }>(`/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  remove: (id: string, password: string) =>
    request<{ ok: true }>(`/${id}`, { method: "DELETE", body: JSON.stringify({ password }) }),
};
