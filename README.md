# 프롬마켓

전세 계약부터 연말정산까지, 생활에 바로 쓰는 프롬프트를 사고파는 마켓 시안이에요.

- 사이트: https://easy-prompt-star.github.io/
- 결제는 토스페이먼츠 테스트 모드라 실제로 돈이 나가지 않아요.
- 상품, 판매자, 가격, 평점은 모두 예시 데이터예요.
- 회원가입·결제를 실제로 연결하는 방법은 [SETUP.md](SETUP.md)를 보세요.

## 구조

| 파일 | 역할 |
|---|---|
| `index.html`, `assets/app.js` | 메인 (검색·카테고리·상세·내 프롬프트) |
| `checkout.html`, `assets/checkout.js` | 주문하기 (토스페이먼츠 결제위젯) |
| `success.html`, `fail.html`, `assets/result.js` | 결제 결과 |
| `assets/shared.js` | 상품 데이터와 공용 도구 |
| `assets/store.js` | 계정·구매 기록 (Supabase 또는 데모 모드) |
| `assets/auth-ui.js` | 가입·로그인 창, 헤더 계정 메뉴 |
| `assets/config.js` | Supabase·토스 키 설정 |
| `supabase/` | DB 스키마와 결제 승인 함수 |
