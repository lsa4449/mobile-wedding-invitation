import { FormEvent, useCallback, useEffect, useState } from "react";
import { GuestbookEntry, guestbookApi, isGuestbookConfigured } from "./api";

type GuestbookProps = { onBack: () => void };
type GuestbookDialog =
  | { type: "edit"; entry: GuestbookEntry; password: string; name: string; message: string }
  | { type: "delete"; entry: GuestbookEntry; password: string };

export default function Guestbook({ onBack }: GuestbookProps) {
  const [mode, setMode] = useState<"write" | "list">("list");
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<GuestbookDialog | null>(null);
  const [dialogError, setDialogError] = useState("");
  const [dialogSubmitting, setDialogSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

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
      setMode("list");
      setNotice("축하 메시지가 저장되었어요 🌿");
    } catch (e) {
      setError(e instanceof Error ? e.message : "등록하지 못했어요.");
    } finally {
      setSubmitting(false);
    }
  }

  function edit(entry: GuestbookEntry) {
    setDialogError("");
    setDialog({ type: "edit", entry, password: "", name: entry.name, message: entry.message });
  }

  function remove(entry: GuestbookEntry) {
    setDialogError("");
    setDialog({ type: "delete", entry, password: "" });
  }

  async function submitDialog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dialog || dialogSubmitting) return;

    setDialogSubmitting(true);
    setDialogError("");
    try {
      if (dialog.type === "edit") {
        const name = dialog.name.trim();
        const message = dialog.message.trim();
        if (!name) {
          setDialogError("수정할 이름을 입력해 주세요.");
          return;
        }
        if (!message) {
          setDialogError("수정할 메시지를 입력해 주세요.");
          return;
        }
        await guestbookApi.update(dialog.entry.id, {
          password: dialog.password,
          name,
          message,
        });
        setNotice("축하 메시지가 수정되었어요 🌿");
      } else {
        await guestbookApi.remove(dialog.entry.id, dialog.password);
        setNotice("축하 메시지가 삭제되었어요.");
      }
      await refresh();
      setDialog(null);
    } catch (e) {
      setDialogError(e instanceof Error ? e.message : "요청을 처리하지 못했어요.");
    } finally {
      setDialogSubmitting(false);
    }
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
        <div><button onClick={() => edit(entry)}>수정</button><button onClick={() => remove(entry)}>삭제</button></div>
      </article>)}
    </div>
    </>}
    </div>
    <button className="write-toggle" onClick={() => setMode(mode === "write" ? "list" : "write")} aria-label={mode === "write" ? "방명록 목록 보기" : "축하 메시지 작성"}>
      {mode === "write" ? "☷" : "✎"}
    </button>
    {notice && <div className="app-toast" role="status">{notice}</div>}
    {dialog && <div className="guestbook-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !dialogSubmitting) setDialog(null);
    }}>
      <form className="guestbook-modal" onSubmit={submitDialog} role="dialog" aria-modal="true" aria-labelledby="guestbook-dialog-title">
        <div className="modal-leaf" aria-hidden="true">🌿</div>
        <h3 id="guestbook-dialog-title">{dialog.type === "edit" ? "축하 메시지 수정" : "메시지를 삭제할까요?"}</h3>
        <p>{dialog.type === "edit"
          ? "작성할 때 사용한 비밀번호를 입력해 주세요."
          : <><strong>{dialog.entry.name}</strong>님의 메시지를 삭제하려면<br />비밀번호를 입력해 주세요.</>}</p>
        {dialog.type === "edit" && <label className="modal-field">
          <span>이름</span>
          <input
            required
            maxLength={20}
            autoComplete="name"
            value={dialog.name}
            onChange={(event) => setDialog({ ...dialog, name: event.target.value })}
          />
        </label>}
        {dialog.type === "edit" && <label className="modal-field">
          <span>축하 메시지</span>
          <textarea
            value={dialog.message}
            maxLength={300}
            rows={4}
            onChange={(event) => setDialog({ ...dialog, message: event.target.value })}
          />
        </label>}
        <label className="modal-field">
          <span>비밀번호</span>
          <input
            autoFocus
            required
            minLength={4}
            maxLength={30}
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호를 입력해 주세요"
            value={dialog.password}
            onChange={(event) => setDialog({ ...dialog, password: event.target.value })}
          />
        </label>
        {dialogError && <p className="modal-error" role="alert">{dialogError}</p>}
        <div className="modal-actions">
          <button type="button" className="modal-cancel" disabled={dialogSubmitting} onClick={() => setDialog(null)}>취소</button>
          <button type="submit" className={dialog.type === "delete" ? "modal-delete" : "modal-confirm"} disabled={dialogSubmitting}>
            {dialogSubmitting ? "처리 중…" : dialog.type === "edit" ? "수정하기" : "삭제하기"}
          </button>
        </div>
      </form>
    </div>}
  </section>;
}

function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return <header className="page-header">
    <button className="back-button" onClick={onBack} aria-label="뒤로 가기">◀</button>
    <h2><span>{title}</span></h2>
  </header>;
}
