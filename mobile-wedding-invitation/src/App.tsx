import { type ReactNode, useEffect, useRef, useState } from "react";
import Guestbook from "./Guestbook";
import { gallery, wedding } from "./config";

type Screen = "cover" | "menu" | "gallery" | "guestbook" | "information";
type MenuScreen = Exclude<Screen, "cover" | "menu">;

function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return <header className="page-header">
    <button className="back-button" onClick={onBack} aria-label="뒤로 가기">◀</button>
    <h2><span>{title}</span></h2>
  </header>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("cover");
  const [selectedMenu, setSelectedMenu] = useState<MenuScreen>("information");
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [notice, setNotice] = useState("");
  const menuTimer = useRef<number | undefined>(undefined);
  const noticeTimer = useRef<number | undefined>(undefined);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;
    void audio.play().catch(() => {
      // Mobile browsers can block sound until the visitor taps the music
      // button or enters the invitation. The control stays visible on cover.
    });
  }, []);

  function playMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.35;
    void audio.play().catch(() => setIsMusicPlaying(false));
  }

  function enterInvitation() {
    if (musicEnabled) playMusic();
    setScreen("menu");
  }

  function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setMusicEnabled(true);
      playMusic();
    } else {
      setMusicEnabled(false);
      audio.pause();
    }
  }

  function withMusic(page: ReactNode) {
    return <>
      {page}
      {notice && <div className="global-toast" role="status">{notice}</div>}
      <audio
        ref={audioRef}
        src="/audio/wedding-bgm.mp3"
        autoPlay
        loop
        preload="metadata"
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
      />
      <button
        type="button"
        className={`music-toggle ${isMusicPlaying ? "playing" : "paused"}`}
        onClick={toggleMusic}
        aria-label={isMusicPlaying ? "배경음악 끄기" : "배경음악 재생하기"}
        title={isMusicPlaying ? "배경음악 끄기" : "배경음악 재생하기"}
      >{isMusicPlaying ? "♫" : "♪"}</button>
    </>;
  }

  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice(`${label}을 복사했어요 🌿`);
    } catch {
      setNotice("복사하지 못했어요. 다시 시도해 주세요.");
    }
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 2200);
  }

  function openMenu(target: MenuScreen) {
    setSelectedMenu(target);
    window.clearTimeout(menuTimer.current);
    menuTimer.current = window.setTimeout(() => setScreen(target), 260);
  }

  if (screen === "cover") return withMusic(<main className="app-phone cover-screen" onClick={enterInvitation}>
    <div className="cover-shade" />
    <div className="cover-title" aria-label="초대해요 결혼식장">
      <div><i>초</i><i>대</i><i>해</i><i>요</i></div>
      <div><i>결</i><i>혼</i><i>식</i><i>장</i></div>
    </div>
    <p className="tap-copy">화면을 눌러 입장하기</p>
  </main>);

  if (screen === "menu") return withMusic(<main className="app-phone menu-screen">
    <img src="/images/hero-couple.png" alt="꽃으로 장식된 예식장의 신랑 신부" />
    <button className="back-button menu-back-button" onClick={() => setScreen("cover")} aria-label="첫 화면으로 돌아가기">◀</button>
    <div className="menu-panel">
      <div className="menu-list" role="navigation" aria-label="청첩장 메뉴">
        <button className={selectedMenu === "information" ? "selected" : ""} onClick={() => openMenu("information")}><span>예식 안내</span></button>
        <button className={selectedMenu === "gallery" ? "selected" : ""} onClick={() => openMenu("gallery")}><span>사진 보기</span></button>
        <button className={selectedMenu === "guestbook" ? "selected" : ""} onClick={() => openMenu("guestbook")}><span>방명록</span></button>
      </div>
      <p>어디부터 둘러볼까요?</p>
    </div>
  </main>);

  if (screen === "gallery") return withMusic(<main className="app-phone app-page themed-page yellow-page leaf-pattern">
    <PageHeader title="사진 보기" onBack={() => setScreen("menu")} />
    <div className="page-scroll">
      <p className="section-description">사진을 눌러 크게 볼 수 있어요</p>
      <div className="gallery-grid">{gallery.map((item, index) => <button key={item.src} onClick={() => setPhotoIndex(index)}>
        <img src={item.src} alt={item.alt} onError={(event) => event.currentTarget.parentElement?.classList.add("missing-photo")} />
        <span>사진 준비 중</span>
      </button>)}</div>
    </div>
    {photoIndex !== null && <div className="lightbox" role="dialog" aria-modal="true">
      <button className="close-button" onClick={() => setPhotoIndex(null)} aria-label="닫기">×</button>
      <button className="photo-arrow left" onClick={() => setPhotoIndex((photoIndex - 1 + gallery.length) % gallery.length)}>‹</button>
      <img src={gallery[photoIndex].src} alt={gallery[photoIndex].alt} />
      <button className="photo-arrow right" onClick={() => setPhotoIndex((photoIndex + 1) % gallery.length)}>›</button>
      <p>{photoIndex + 1} / {gallery.length}</p>
    </div>}
  </main>);

  if (screen === "guestbook") return withMusic(<main className="app-phone"><Guestbook onBack={() => setScreen("menu")} /></main>);

  return withMusic(<main className="app-phone app-page themed-page pink-page leaf-pattern">
    <PageHeader title="예식 안내" onBack={() => setScreen("menu")} />
    <div className="page-scroll information-content">
      <section className="invitation-section">
      <h3>우리의 결혼식에 초대합니다</h3>
      <div className="lace-divider top-lace" />
      <img className="couple-photo" src="/images/hero-couple.png" alt="꽃으로 장식된 예식장의 신랑 신부" />
      <div className="name-row"><span>신랑</span><strong>{wedding.groom}</strong></div>
      <div className="name-row"><span>신부</span><strong>{wedding.bride}</strong></div>
      <div className="ribbon-divider">🎀</div>
      <p className="large-copy">{wedding.dateText}</p>
      <p><strong>{wedding.venue}</strong><br />{wedding.address}</p>
      <div className="lace-divider" />
      <h3>오시는 길과 이용 안내</h3>
      </section>
      <section className="route-section">
      <dl className="travel-list">
        <div><dt><i className="travel-icon subway-icon" />지하철</dt><dd>{wedding.subway}</dd></div>
        <div><dt><i className="travel-icon car-icon" />주차</dt><dd>{wedding.parking}</dd></div>
        <div><dt><i className="travel-icon meal-icon" />연회장</dt><dd>{wedding.meal}</dd></div>
      </dl>
      {(wedding.mapUrl || wedding.phone) && <div className="button-row">
        {wedding.mapUrl && <a className="primary" href={wedding.mapUrl} target="_blank">지도 열기</a>}
        {wedding.phone && <a className="primary" href={`tel:${wedding.phone}`}>전화하기</a>}
      </div>}
      <div className="accounts"><h3>🌸 마음 전하실 곳 🌸</h3>{wedding.accounts.map((account) =>
        <button key={account.role} onClick={() => copy(account.number, "계좌번호")}>
          <strong>{account.role} {account.owner}</strong><span>{account.bank} {account.number}</span><small>복사</small>
        </button>)}</div>
      </section>
      <button className="share-button" onClick={() => copy(location.href, "청첩장 주소")}>🔗 청첩장 주소 복사</button>
    </div>
  </main>);
}
