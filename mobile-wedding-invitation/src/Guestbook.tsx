import { FormEvent, useCallback, useEffect, useState } from "react";
import { GuestbookEntry, guestbookApi } from "./api";

export default function Guestbook() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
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
    const form = new FormData(event.currentTarget);
    try {
      await guestbookApi.create({
        name: String(form.get("name") ?? ""),
        message: String(form.get("message") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      event.currentTarget.reset();
      await refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "등록하지 못했어요."); }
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

  return <section id="guestbook" className="section green">
    <h2>방명록</h2>
    <p className="section-description">두 사람에게 축하의 마음을 남겨주세요</p>
    <form className="guestbook-form" onSubmit={submit}>
      <label>이름<input name="name" required maxLength={20} autoComplete="name" /></label>
      <label>축하 메시지<textarea name="message" required maxLength={300} rows={4} /></label>
      <label>비밀번호<input name="password" required minLength={4} maxLength={30} type="password" autoComplete="new-password" placeholder="수정·삭제할 때 사용해요" /></label>
      <button className="primary green-button">축하 남기기</button>
    </form>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="guestbook-list" aria-live="polite">
      {loading ? <p>불러오는 중…</p> : entries.map((entry) => <article className="note" key={entry.id}>
        <strong>{entry.name}</strong>
        <p>{entry.message}</p>
        <small>{new Date(entry.created_at).toLocaleDateString("ko-KR")}</small>
        <div><button onClick={() => void edit(entry)}>수정</button><button onClick={() => void remove(entry)}>삭제</button></div>
      </article>)}
    </div>
  </section>;
}
