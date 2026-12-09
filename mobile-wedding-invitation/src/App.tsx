import { useState } from "react";
import Guestbook from "./Guestbook";
import { gallery, wedding } from "./config";

function copy(value: string, label: string) {
  void navigator.clipboard.writeText(value).then(() => alert(`${label}을 복사했어요.`));
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  if (!opened) return <main className="cover" onClick={() => setOpened(true)}>
    <div className="cover-copy"><span>초대해요</span><strong>결혼식장</strong></div>
    <div className="couple-placeholder">🤵🏻‍♂️ 💐 👰🏻‍♀️</div>
    <p>화면을 눌러 입장하기</p>
  </main>;

  return <main className="app-shell">
    <header className="hero">
      <p>우리의 결혼식에 초대합니다</p>
      <div className="hero-photo image-placeholder">메인 웨딩 이미지</div>
      <h1>{wedding.groom} <span>♥</span> {wedding.bride}</h1>
      <p>{wedding.dateText}<br />{wedding.venue}</p>
    </header>

    <nav className="quick-menu" aria-label="빠른 메뉴">
      <a href="#gallery">사진 보기</a><a href="#guestbook">방명록</a><a href="#information">예식 안내</a>
    </nav>

    <section id="gallery" className="section yellow">
      <h2>사진 보기</h2><p className="section-description">사진을 눌러 크게 볼 수 있어요</p>
      <div className="gallery">{gallery.map((item, index) =>
        <button key={item.src} onClick={() => setPhoto(item.src)}><img src={item.src} alt={item.alt} onError={(e) => { e.currentTarget.style.display = "none"; }} /><span>사진 {index + 1}</span></button>
      )}</div>
    </section>

    <Guestbook />

    <section id="information" className="section pink">
      <h2>예식 안내</h2>
      <div className="couple-placeholder small">🤵🏻‍♂️ 💐 👰🏻‍♀️</div>
      <h3>{wedding.groom} · {wedding.bride}</h3>
      <p>{wedding.dateText}</p><p><strong>{wedding.venue}</strong><br />{wedding.address}</p>
      <hr /><h3>오시는 길과 이용 안내</h3>
      <dl><dt>🚇 지하철</dt><dd>{wedding.subway}</dd><dt>🚗 주차</dt><dd>{wedding.parking}</dd><dt>🍽️ 연회장</dt><dd>{wedding.meal}</dd></dl>
      {(wedding.mapUrl || wedding.phone) && <div className="button-row">
        {wedding.mapUrl && <a className="primary" href={wedding.mapUrl} target="_blank">지도 열기</a>}
        {wedding.phone && <a className="primary" href={`tel:${wedding.phone}`}>전화하기</a>}
      </div>}
      {wedding.phone && <p>{wedding.phone}</p>}
      <div className="accounts"><h3>🌸 마음 전하실 곳 🌸</h3>{wedding.accounts.map((account) =>
        <button key={account.role} onClick={() => copy(account.number, "계좌번호")}><strong>{account.role} {account.owner}</strong><span>{account.bank} {account.number}</span><small>복사</small></button>
      )}</div>
    </section>

    <footer><button onClick={() => copy(location.href, "청첩장 주소")}>🔗 청첩장 주소 복사</button><p>{wedding.groom} ♥ {wedding.bride}</p></footer>
    {photo && <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setPhoto(null)}><button aria-label="닫기">×</button><img src={photo} alt="확대된 웨딩 사진" /></div>}
  </main>;
}
