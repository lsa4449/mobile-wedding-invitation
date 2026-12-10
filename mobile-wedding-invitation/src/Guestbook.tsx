import { FormEvent, useCallback, useEffect, useState } from "react";
import { GuestbookEntry, guestbookApi, isGuestbookConfigured } from "./api";

type GuestbookProps = { onBack: () => void };

export default function Guestbook({ onBack }: GuestbookProps) {
  const [mode, setMode] = useState<"write" | "list">("list");
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!isGuestbookConfigured) {
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const data = await guestbookApi.list();
      setEntries(data.entries);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "방명록을 불러오지 못했어요.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setSubmitting(true);
    setError("");
    try {
      await guestbookApi.create({
        name: String(form.get("name") ?? ""),
        message: String(form.get("message") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      formElement.reset();
      await refresh();
      window.alert("방명록 저장 완료 ♥ 감사합니당~.");
      setMode("list");
    } catch (e) {
      setError(e instanceof Error ? e.message : "등록하지 못했어요.");
    } finally {
      setSubmitting(false);
    }
  }

  async function edit(entry: GuestbookEntry) {
    const password = window.prompt("작성할 때 입력한 비밀번호를 입력해 주세요.");
    if (!password) return;
    const message = window.prompt("수정할 메시지를 입력해 주세요.", entry.message);
    if (!message || message === entry.message) return;
    try { await guestbookApi.update(entry.id, { password, message }); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "수정하지 못했어요."); }
  }

  async function remove(entry: GuestbookEntry) {
    const password = window.prompt("삭제하려면 비밀번호를 입력해 주세요.");
    if (!password || !window.confirm("이 축하 메시지를 삭제할까요?")) return;
    try { await guestbookApi.remove(entry.id, password); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "삭제하지 못했어요."); }
  }

  return <section className="app-page themed-page green-page leaf-pattern">
    <PageHeader title="방명록" onBack={onBack} />
    <div className="page-scroll">
    <img className="group-photo" src="/images/guestbook-group.png" alt="신랑 신부와 친구들의 단체사진" />
    {mode === "write" ? <>
    <p className="section-description">두 사람에게 축하의 마음을 남겨주세요</p>
    <form className="guestbook-form" onSubmit={submit}>
      <label className="field-row"><span>이름</span><input name="name" required maxLength={20} autoComplete="name" /></label>
      <label className="field-row message-row"><span>축하 메시지</span><textarea name="message" required maxLength={300} rows={4} /></label>
      <label className="field-row"><span>비밀번호</span><input name="password" required minLength={4} maxLength={30} type="password" autoComplete="new-password" placeholder="수정·삭제할 때 사용해요" /></label>
      <button className="primary green-button" disabled={!isGuestbookConfigured || submitting}>{submitting ? "저장 중…" : "축하 남기기"}</button>
    </form>
    {error && <p className="error" role="alert">{error}</p>}
    {!isGuestbookConfigured && <p className="setup-notice">Supabase 연결 후 축하 메시지를 남길 수 있어요.</p>}
    </> : <>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="guestbook-list" aria-live="polite">
      {!isGuestbookConfigured ? <p className="setup-notice">Supabase를 연결하면 방명록이 여기에 표시돼요.</p> : loading ? <p>불러오는 중…</p> : entries.length === 0 ? <p className="empty-note">첫 번째 축하 메시지를 남겨주세요!</p> : entries.map((entry, index) => <article className={`note pin-${index % 4}`} key={entry.id}>
        <i className="pushpin" aria-hidden="true" />
        <strong>{entry.name}</strong>
        <p>{entry.message}</p>
        <small>{new Date(entry.created_at).toLocaleDateString("ko-KR")}</small>
        <div><button onClick={() => void edit(entry)}>수정</button><button onClick={() => void remove(entry)}>삭제</button></div>
      </article>)}
    </div>
    </>}
    </div>
    <button className="write-toggle" onClick={() => setMode(mode === "write" ? "list" : "write")} aria-label={mode === "write" ? "방명록 목록 보기" : "축하 메시지 작성"}>
      {mode === "write" ? "☷" : "✎"}
    </button>
  </section>;
}

function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return <header className="page-header">
    <button className="back-button" onClick={onBack} aria-label="뒤로 가기">◀</button>
    <h2><span>{title}</span></h2>
  </header>;
}
