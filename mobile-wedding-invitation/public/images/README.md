# 이미지 교체 위치

- `hero-couple.png`: 첫 입장 화면·메뉴·예식 안내의 신랑 신부 이미지
- `guestbook-group.png`: 방명록 상단 단체사진
- `og-image.webp`: 카카오톡·SNS 링크 미리보기 (권장 1200×630)
- `gallery-1.webp` ~ `gallery-12.webp`: 사진첩 이미지

나중에 직접 촬영한 사진을 같은 파일명으로 교체하면 코드 수정 없이 반영됩니다. 사진 수나 파일명을 바꾸려면 `src/config.ts`의 `gallery` 배열을 수정하세요.

사진은 긴 변 기준 1600px 이하, WebP 품질 75~85 정도를 권장합니다.
