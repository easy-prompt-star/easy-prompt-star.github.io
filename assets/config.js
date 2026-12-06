/* 프롬마켓 설정. 자세한 연결 방법은 SETUP.md를 보세요. */
window.PM_CONFIG = {
  // Supabase → Project Settings → API의 Project URL과 anon(public) 키.
  // 둘 다 비워 두면 데모 모드로 동작해요. (가입 정보와 구매 내역이 방문자 브라우저에만 저장돼요)
  // service_role 키는 절대 여기에 넣지 마세요.
  supabaseUrl: '',
  supabaseAnonKey: '',

  // 토스페이먼츠 결제위젯 클라이언트 키.
  // 아래 값은 토스페이먼츠가 문서·예제용으로 공개한 테스트 키라서 실제로 돈이 나가지 않아요.
  // 개발자센터에서 내 키를 받으면 결제위젯 연동 키(test_gck_...)로 바꾸고,
  // 같은 키 쌍의 시크릿 키는 Supabase Secrets의 TOSS_SECRET_KEY에 넣으세요.
  tossClientKey: 'test_gck_docs_Ovk5rk1EwkEbP0W43n07xlzm',
};
