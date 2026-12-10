# Supabase 방명록 연결 가이드

처음 사용하는 사람을 기준으로 작성한 순서입니다. 아래 작업이 끝나면 방명록 작성·조회·비밀번호 확인 후 수정·삭제가 실제 데이터베이스에서 동작합니다.

## 준비물

- Supabase 계정
- 현재 프로젝트를 연 VS Code
- 프로젝트 루트에서 `npm run dev`가 실행되는 상태

## 1. Supabase 프로젝트 만들기

1. [Supabase Dashboard](https://supabase.com/dashboard)에 로그인합니다.
2. **New project**를 누릅니다.
3. Organization을 선택하고 아래처럼 입력합니다.
   - Project name: `mobile-wedding-invitation`
   - Database password: 자동 생성하거나 강한 비밀번호 사용
   - Region: 한국과 가까운 지역 선택
4. **Create new project**를 누르고 준비가 완료될 때까지 기다립니다.

Database password는 GitHub나 `.env`에 넣지 않습니다. 이 프로젝트의 프런트 화면에서는 사용하지 않습니다.

## 2. 방명록 테이블 만들기

1. 왼쪽 메뉴에서 **SQL Editor**를 누릅니다.
2. **New query**를 누릅니다.
3. 로컬 프로젝트의 `supabase/migrations/001_guestbook.sql` 내용을 전부 복사해 붙여넣습니다.
4. 오른쪽 아래의 **Run**을 누릅니다.
5. 왼쪽 **Table Editor**에서 `guestbook_entries` 테이블이 보이면 성공입니다.

이 SQL은 RLS를 켜고 브라우저에서 테이블에 직접 접근하지 못하게 막습니다. 실제 쓰기·수정·삭제는 다음 단계의 Edge Function만 수행합니다.

## 3. Edge Function 배포하기

### 추천: Dashboard에서 배포

1. 왼쪽 메뉴에서 **Edge Functions**를 누릅니다.
2. **Deploy a new function → Via Editor**를 선택합니다.
3. 함수 이름을 `guestbook`으로 입력합니다.
4. 기본 코드를 모두 지우고 `supabase/functions/guestbook/index.ts` 내용을 붙여넣습니다.
5. **Deploy function**을 누릅니다.

배포 후 함수 주소는 다음 형태입니다.

```text
https://프로젝트REF.supabase.co/functions/v1/guestbook
```

### 대안: VS Code 터미널에서 배포

Dashboard 편집기가 불편할 때만 사용합니다.

```powershell
npx supabase login
npx supabase link --project-ref 프로젝트REF
npx supabase functions deploy guestbook --use-api
```

브라우저 로그인 창이 뜨면 Supabase 로그인을 승인합니다. `프로젝트REF`는 Dashboard 주소의 `/project/` 뒤 문자열입니다.

## 4. 공개 연결값 복사하기

1. Supabase Dashboard 상단의 **Connect** 또는 **Settings → API Keys**를 엽니다.
2. 다음 두 값만 복사합니다.
   - Project URL: `https://프로젝트REF.supabase.co`
   - Publishable key: `sb_publishable_...`
3. 프로젝트 루트에서 `.env.example`을 복사해 `.env` 파일을 만듭니다.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

`.env`를 다음처럼 채웁니다.

```env
VITE_SUPABASE_URL=https://프로젝트REF.supabase.co
VITE_GUESTBOOK_FUNCTION_URL=https://프로젝트REF.supabase.co/functions/v1/guestbook
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_복사한값
```

`sb_secret_...`로 시작하는 Secret key는 절대 `.env`, 브라우저 코드, GitHub에 넣지 않습니다. 이 프로젝트에는 Secret key를 직접 입력할 필요가 없습니다.

## 5. 로컬에서 확인하기

환경변수는 개발 서버를 다시 시작해야 적용됩니다.

```powershell
# 실행 중인 서버에서 Ctrl+C
npm run dev
```

확인 순서:

1. 메인 화면을 눌러 입장
2. **방명록** 선택
3. 오른쪽 아래 연필 버튼 선택
4. 이름·메시지·비밀번호 입력 후 등록
5. 목록에서 등록 내용 확인
6. 수정·삭제 시 작성할 때 사용한 비밀번호 확인

## 6. 오류가 날 때

| 화면/오류 | 확인할 것 |
|---|---|
| `Supabase 연결 후...` 표시 | `.env` 파일명과 세 변수, 개발 서버 재시작 여부 |
| `401` 또는 `Invalid JWT` | Publishable key를 사용했는지, 오래된 anon key와 섞이지 않았는지 |
| `500` 또는 등록 실패 | SQL 실행 여부와 Edge Function의 Logs 확인 |
| CORS 오류 | `guestbook` 함수에 이 프로젝트의 최신 `index.ts`가 배포됐는지 |
| 수정·삭제 실패 | 등록할 때 입력한 비밀번호와 동일한지 |

## 보안 메모

- 비밀번호 원문은 저장하지 않고 무작위 salt와 PBKDF2-SHA256 해시만 저장합니다.
- DB 테이블은 RLS 및 권한 회수로 공개 키의 직접 접근을 차단합니다.
- `.env`는 `.gitignore`에 포함되어 GitHub에 올라가지 않습니다.
- 실제 공개 전에는 스팸 방지를 위해 Cloudflare Turnstile과 작성 횟수 제한을 추가하는 것이 좋습니다.

