# 김현구 ♥ 이수아 모바일 청첩장

React + TypeScript + Supabase로 만든 개인용 모바일 청첩장 MVP입니다. Cloudflare Pages에 프론트를 무료로 배포하고, Supabase Edge Function과 PostgreSQL로 방명록을 운영합니다.

## 포함 기능

- 모바일 우선 반응형 초대 화면
- 사진 갤러리와 확대 보기
- 예식·교통·주차·연회장 안내
- 지도, 전화, 계좌번호 복사
- 방명록 작성, 비밀번호 확인 후 수정·삭제
- Open Graph 기본 설정
- Cloudflare Pages 배포 가능

## 로컬 실행

```bash
cp .env.example .env
npm install
npm run dev
```

방명록을 연결하기 전에도 화면은 확인할 수 있지만, 방명록 API 호출은 환경변수 설정 전까지 오류 안내가 표시됩니다.

## Supabase 설정

1. Supabase에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/migrations/001_guestbook.sql`을 실행합니다.
3. Supabase CLI로 로그인하고 프로젝트를 연결합니다.
4. Edge Function을 배포합니다.

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase functions deploy guestbook
```

5. `.env`에 프로젝트 URL, Publishable key, 배포된 Function URL을 입력합니다.

처음 설정한다면 [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)의 화면별 안내를 그대로 따라가면 됩니다.

비밀번호는 원문 대신 무작위 salt와 PBKDF2-SHA256 해시로 DB에 저장됩니다. Secret key는 Supabase의 Edge Function 환경에서만 사용하며 브라우저에 노출하지 않습니다.

## Cloudflare Pages 배포

1. GitHub에 이 폴더를 비공개 저장소로 올립니다.
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Git 연결을 선택합니다.
3. 저장소와 `main` 브랜치를 선택합니다.
4. Build command는 `npm run build`, output directory는 `dist`로 입력합니다.
5. `.env`의 세 값을 Cloudflare Pages 환경변수에도 등록합니다.
6. 첫 배포 후 발급되는 `*.pages.dev` 주소로 접속합니다.

## 실제 정보 교체

- 예식 정보와 계좌: `src/config.ts`
- 카카오 미리보기 문구: `index.html`
- 사진: `public/images/`
- 색상과 레이아웃: `src/styles.css`

현재 예식 날짜·시간·장소·교통 정보는 모두 `미정` 상태로 표시됩니다. 확정되면 `src/config.ts`의 해당 값만 바꾸면 됩니다. 지도 URL이나 전화번호가 빈 값이면 관련 버튼은 자동으로 숨겨집니다.

실제 계좌번호를 Git에 남기기 싫다면 `config.ts` 대신 환경변수 또는 비공개 Supabase 설정에서 읽도록 변경하세요.

## 다음 개발 권장 순서

1. 최종 목업에 맞춰 실제 이미지·폰트·애니메이션 적용
2. Cloudflare Turnstile과 작성 빈도 제한 추가
3. 신랑·신부용 관리자 숨김·삭제 화면 추가
4. 카카오톡 공유 SDK와 네이버·카카오 지도 딥링크 연결
5. QR 코드 생성과 실물 청첩장 인쇄 전 URL 고정

## 주의

`.env`, 서비스 역할 키, 관리자 비밀번호, 원본 사진은 Git에 커밋하지 마세요. QR 인쇄 전에 최종 도메인을 먼저 확정해야 합니다.
