# 프롬마켓 설정 가이드

## 지금 상태

| 기능 | 지금 (설정 없음) | Supabase 연결 후 |
|---|---|---|
| 회원가입·로그인 | **데모 모드**: 이름·이메일만 방문자 브라우저에 저장, 비밀번호는 저장하지 않음 | 이메일 가입, 카카오 로그인 |
| 결제 | 토스페이먼츠 **문서용 공개 테스트 키**로 실제 결제창까지 진행 (돈은 안 나감) | 같은 결제창 + 서버에서 금액 검증·결제 승인 |
| 구매 기록 | 방문자 브라우저에만 저장 | Supabase DB에 저장, 어느 기기에서든 열람 |

데모 모드에서는 결제창 인증까지만 하고 토스 **결제 승인(confirm)** 은 건너뛰어요. 승인은 시크릿 키가 필요해서 브라우저가 아니라 서버(Supabase Edge Function)에서만 해야 하거든요.

## 로컬에서 실행

```bash
cd easy-prompt-star.github.io
python3 -m http.server 8080
```

브라우저에서 http://localhost:8080 을 열면 돼요.

## 1. Supabase 연결 (회원가입·구매 기록)

1. https://supabase.com 에서 새 프로젝트를 만들어요 (무료 플랜으로 충분해요).
2. **SQL Editor**에 [`supabase/schema.sql`](supabase/schema.sql)을 통째로 붙여넣고 Run.
3. **Project Settings → API**에서 `Project URL`과 `anon public` 키를 [`assets/config.js`](assets/config.js)의 `supabaseUrl`, `supabaseAnonKey`에 넣어요.
   - anon 키는 브라우저에 공개돼도 되는 키예요. `service_role` 키는 절대 넣지 마세요.
4. **Authentication → URL Configuration**
   - Site URL: `https://easy-prompt-star.github.io`
   - Redirect URLs: `https://easy-prompt-star.github.io/**`, `http://localhost:8080/**`
5. (테스트할 때만) **Authentication → Providers → Email**에서 *Confirm email*을 끄면 메일 인증 없이 바로 가입돼요.

## 2. 결제 승인 함수 배포

1. 토스페이먼츠 개발자센터(https://developers.tosspayments.com)에 가입하면 사업자 없이도 **테스트 키**를 받을 수 있어요.
   **API 키 → 결제위젯 연동 키**에서 클라이언트 키(`test_gck_...`)와 시크릿 키(`test_gsk_...`)를 확인해요.
2. 클라이언트 키는 `assets/config.js`의 `tossClientKey`에 넣어요. (같은 계정에서 나온 키 쌍이어야 승인이 돼요)
3. Supabase 대시보드 **Edge Functions → Secrets**에 추가:
   - `TOSS_SECRET_KEY` = 시크릿 키
   - `ALLOWED_ORIGIN` = `https://easy-prompt-star.github.io` (선택, 다른 사이트에서 호출 못 하게 막아요)
4. **Edge Functions → Deploy a new function → Via Editor**에서 이름을 `confirm-payment`로 하고
   [`supabase/functions/confirm-payment/index.ts`](supabase/functions/confirm-payment/index.ts) 내용을 붙여넣고 Deploy.
   (Supabase CLI가 있다면 `supabase functions deploy confirm-payment`로 해도 돼요)

## 3. 카카오 로그인

1. https://developers.kakao.com 에서 애플리케이션을 만들고 **카카오 로그인**을 켜요.
2. Redirect URI: `https://<프로젝트 ref>.supabase.co/auth/v1/callback`
3. 동의항목에서 닉네임을 켜요. 이메일 동의항목은 비즈 앱 전환이 필요할 수 있어요.
4. **앱 키 → REST API 키**와 **보안 → Client Secret**을 Supabase **Authentication → Providers → Kakao**에 넣고 켜요.

## 정식 판매 전 체크리스트

- [ ] 사업자등록, 통신판매업 신고
- [ ] 토스페이먼츠 가맹 계약 (심사 때 사이트에 이용약관·환불 정책·개인정보 처리방침·사업자 정보가 있어야 해요)
- [ ] live 키로 교체: 클라이언트 키는 `assets/config.js`, 시크릿 키는 Supabase Secrets
- [ ] **유료 프롬프트 본문 숨기기**: 지금은 전체 본문이 `assets/shared.js`에 있어서 소스 보기로 누구나 볼 수 있어요. 공개 파일에는 미리보기 줄만 남기고, 전체 본문은 `prompt_contents` 테이블(산 사람만 읽기 가능)에서 불러오게 바꿔야 해요.
- [ ] 가입 창의 약관 동의 문구에 실제 약관 링크 연결
- [ ] '시안' 표시, 예시 상품·판매자·평점 정리
- [ ] 가격을 바꾸면 `assets/shared.js`의 `price`와 `supabase/schema.sql`의 products를 같이 바꾸기
