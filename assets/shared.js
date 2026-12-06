/* 프롬마켓 공용 데이터와 도구 (모든 페이지에서 사용) */
(function () {
  const PATHS = {
    grid: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
    wallet: '<rect x="3" y="6.5" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><path d="M6.5 6.5 15 3.8l1.2 2.7"/><circle cx="16.5" cy="15" r="1.1" fill="currentColor" stroke="none"/>',
    receipt: '<path d="M6 3.5h12v17l-2.4-1.6-2.4 1.6-2.4-1.6-2.4 1.6L6 20.5z"/><path d="M9 8.5h6M9 12h6M9 15.5h3.5"/>',
    doc: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/><path d="m9.8 14.2 1.9 1.9 3.3-3.8"/>',
    brief: '<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M9 7.5v-2a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/><path d="M3 12.5h18"/>',
    family: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10.5" r="2.2"/><path d="M3.5 20c.4-3.3 2.6-5.5 5.5-5.5s5.1 2.2 5.5 5.5"/><path d="M15.6 20c.3-2 1.1-3.4 2.3-3.9 1.6.3 2.6 1.8 2.6 3.9"/>',
    trend: '<path d="M4 17l5-5 4 4 7-7.5"/><path d="M15 8.5h5v5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    card: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/><path d="M6 15h4"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    chev: '<path d="m6 9 6 6 6-6"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5"/><path d="M12 16.5v.01"/>',
    bag: '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
    shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  };
  const svg = (name, sw = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;

  const CATS = [
    { id: 'all', label: '전체', icon: 'grid', hue: 'var(--ink-2)' },
    { id: 'home', label: '부동산·주거', icon: 'home', hue: '#2F7CF6', badge: '인기' },
    { id: 'budget', label: '예산·가계부', icon: 'wallet', hue: '#0FA37F' },
    { id: 'tax', label: '세금·연말정산', icon: 'receipt', hue: '#E0861B', badge: '시즌' },
    { id: 'legal', label: '계약·생활법률', icon: 'doc', hue: '#7C5CE0' },
    { id: 'career', label: '커리어·이직', icon: 'brief', hue: '#0E97A8' },
    { id: 'family', label: '결혼·육아', icon: 'family', hue: '#E0457B' },
    { id: 'side', label: '부업·수익화', icon: 'trend', hue: '#E5603A', badge: 'NEW' },
  ];

  /* 예시 상품. 가격(price)을 바꾸면 supabase/schema.sql의 products 값도 같이 바꾸세요. */
  const PRODUCTS = [
    { id: 'jeonse-check', cat: 'home', title: '등기부등본 붙여넣는 전세 계약 안전진단', seller: '전세탐정', price: 9900, rating: 4.9, reviews: 312, badge: 'BEST',
      thumb: { v: 'doc', bg: '#163E7A', fg: '#FFFFFF', ac: '#FFD84D', h: ['전세 계약', '안전진단'], s: '등기부등본 3분 분석' },
      desc: '등기부등본과 매매 시세, 보증금만 붙여넣으면 전세가율, 선순위 채권, 신탁·가압류 여부를 위험도별로 정리해 줘요.',
      who: ['첫 전세 계약을 앞두고 등기부등본 읽는 법을 모르는 분', '가계약금 보내기 전에 한 번 더 확인하고 싶은 분', '부모님이나 동생의 계약을 대신 봐 줘야 하는 분'],
      prompt: [
        '너는 주택임대차 계약 전 위험을 점검하는 도우미야.',
        '아래 [등기부등본 갑구·을구], [매매 시세], [보증금]을 읽고 다음 순서로 정리해 줘.',
        '1. 소유자와 계약 상대방이 같은지 확인할 항목',
        '2. 전세가율 = 보증금 ÷ 매매 시세 (%)',
        '3. 을구 근저당 채권최고액 합계 + 보증금이 시세의 몇 %인지',
        '4. 신탁, 가압류, 가처분, 경매개시결정 기재 여부',
        '5. 항목별 위험도를 [양호/주의/위험]으로 표시하고 근거를 한 줄씩',
        '6. 계약 전에 집주인에게 요청할 서류와 특약 문구 3개',
        '마지막에 "법률 자문이 아니며 최종 확인은 전문가와 하세요"를 붙여 줘.',
      ], show: 3,
      ex: { in: '을구 근저당 채권최고액 9,600만원 · 매매 시세 3억 · 보증금 2억 5천', out: '전세가율 83%(위험), 보증금+채권최고액이 시세의 115%(위험). 감액 협상이나 보증보험 가입 가능 여부부터 확인하라는 체크리스트까지 받아요.' } },

    { id: 'special-terms', cat: 'home', title: '전세사기 막는 계약서 특약 문구 생성기', seller: '계약서돋보기', price: 6900, rating: 4.8, reviews: 187,
      thumb: { v: 'poster', bg: '#FFE6D3', fg: '#3A1B0B', ac: '#D4501F', h: ['특약 한 줄이', '보증금 지킨다'], s: '상황별 특약 40종' },
      desc: '내 계약 상황을 입력하면 계약서에 넣을 특약 문구와 집주인에게 보낼 요청 메시지를 같이 만들어 줘요.',
      who: ['근저당이 있는 집이라 불안한 분', '중개사가 써 준 특약이 충분한지 모르겠는 분', '집주인에게 특약 추가를 어떻게 말할지 막막한 분'],
      prompt: [
        '너는 임차인 입장에서 계약서 특약을 검토하는 도우미야.',
        '[계약 조건]과 [등기부등본 요약]을 보고 임차인 보호에 필요한 특약을 골라 줘.',
        '각 특약은 ① 계약서에 옮길 문구 ② 필요한 이유 ③ 집주인이 거절할 때 대안 순서로 써.',
        '잔금일까지 권리 변동 금지, 대출·보증보험 불가 시 계약 해제, 근저당 말소 조건은 꼭 검토해.',
        '마지막으로 집주인에게 보낼 정중한 요청 메시지를 카톡 길이로 써 줘.',
      ], show: 2,
      ex: { in: '근저당 1억 있음, 잔금일에 말소 예정이라고 함', out: '"임대인은 잔금일까지 근저당권을 말소하며, 이행하지 않으면 임차인은 계약을 해제할 수 있다" 외 특약 4개와 요청 메시지 초안' } },

    { id: 'house-tour', cat: 'home', title: '집 보러 갈 때 쓰는 임장 체크리스트 메이커', seller: '발품연구소', price: 4900, rating: 4.8, reviews: 96, badge: 'NEW',
      thumb: { v: 'chat', bg: '#E3F3E8', fg: '#0E3B22', ac: '#17864A', h: ['집 보러 갈 때', '이것만 체크'], s: '현장 질문 30개' },
      desc: '매물 정보를 넣으면 현장에서 확인할 것, 중개사에게 물어볼 질문, 사진으로 남길 곳을 순서대로 뽑아 줘요.',
      who: ['하루에 집을 여러 곳 보러 가는 분', '수압·곰팡이·소음 같은 걸 매번 깜빡하는 분', '처음 자취방을 구하는 사회초년생'],
      prompt: [
        '너는 집을 보러 가는 세입자를 돕는 체크리스트 작성자야.',
        '[주소, 층수, 준공연도, 방향, 보증금/월세]를 보고 현장 체크리스트를 만들어 줘.',
        '구성: 들어가기 전(외관·주차·엘리베이터) → 집 안(수압·배수·곰팡이·창호·소음) → 중개사 질문 → 사진 남길 곳.',
        '준공 20년 이상이면 배관·누수 항목을 늘리고, 저층이면 방범·습기 항목을 추가해.',
        '각 항목은 체크박스 형식으로, 현장에서 10초 안에 확인할 수 있게 짧게 써 줘.',
      ], show: 2,
      ex: { in: '2004년 준공 빌라 2층, 북향, 보증금 1억', out: '"수전 두 개를 동시에 틀어 수압 확인", "북향 창 아래 벽지 들뜸 확인" 등 32개 항목' } },

    { id: 'rent-vs-buy', cat: 'home', title: '전세·월세·매매 월 비용 비교 계산 프롬프트', seller: '집값계산기', price: 5900, rating: 4.7, reviews: 143,
      thumb: { v: 'poster', bg: '#1C1F2A', fg: '#F3F4F7', ac: '#7FE3BC', h: ['전세·월세·매매', '월 비용 비교'], s: '기회비용까지 계산' },
      desc: '보증금, 월세, 대출 금리, 예금 금리를 넣으면 세 가지 선택지의 실제 월 비용을 표 하나로 비교해 줘요.',
      who: ['전세 대출 이자와 월세 중 뭐가 싼지 헷갈리는 분', '재계약 시점에 이사를 고민하는 분', '매매를 고민하지만 계산이 막막한 분'],
      prompt: [
        '너는 주거비를 비교하는 재무 계산 도우미야.',
        '[전세 보증금·대출액·금리], [월세 보증금·월세], [매매가·주담대·금리·기간], [예금 금리]를 받아.',
        '월 비용 = 대출이자 + 월세 + 묶인 자기자본의 기회비용(예금 금리 기준)으로 계산해.',
        '매매는 취득세·중개보수·재산세를 월 단위로 나눠 더하고, 집값 변동은 0%와 ±3% 경우로 따로 보여 줘.',
        '결과는 표 하나와 세 줄 요약으로, 가정한 숫자는 모두 표 아래에 적어 줘.',
      ], show: 2,
      ex: { in: '전세 2억(대출 1.4억, 4.2%) / 월세 보증금 3천에 80만 / 예금 3%', out: '전세 월 약 64만원, 월세 월 약 88만원. 이 가정에서는 전세가 월 24만원 적게 들어요.' } },

    { id: 'card-leak', cat: 'budget', title: '카드 내역으로 새는 돈 찾는 가계부 분석', seller: '월급쪼개기연구소', price: 5900, rating: 4.9, reviews: 421, badge: 'BEST',
      thumb: { v: 'chat', bg: '#FFF2BF', fg: '#2A2200', ac: '#946800', h: ['이번 달', '어디서 샜지?'], s: '카드 내역 자동 분류' },
      desc: '카드사 앱에서 복사한 이용 내역을 붙여넣으면 카테고리별로 나누고, 줄일 수 있는 지출 TOP 5를 찾아 줘요.',
      who: ['가계부를 써 보려다 매번 포기한 분', '월급이 어디로 사라지는지 모르겠는 분', '배달·구독 지출을 숫자로 보고 싶은 분'],
      prompt: [
        '너는 개인 지출을 분석하는 가계부 코치야.',
        '아래 [카드 이용 내역]을 식비·배달·교통·쇼핑·구독·경조사·기타로 분류해 줘.',
        '같은 가맹점 반복 결제, 매달 같은 날 빠지는 정기결제, 새벽 시간대 결제를 따로 표시해.',
        '카테고리별 합계와 비율을 표로 보여 주고, 줄일 수 있는 항목 TOP 5와 예상 절감액을 적어.',
        '잔소리 말고, 다음 달에 바로 해 볼 행동 세 가지로 마무리해.',
      ], show: 2,
      ex: { in: '11월 카드 내역 142건 붙여넣기', out: '배달 31만원(18%), 안 쓰는 구독 3개 2만 7천원. 다음 달 예상 절감액 약 14만원' } },

    { id: 'salary-split', cat: 'budget', title: '사회초년생 첫 월급 통장 쪼개기 설계', seller: '월급쪼개기연구소', price: 4900, rating: 4.8, reviews: 265,
      thumb: { v: 'poster', bg: '#DCE9FF', fg: '#0D2858', ac: '#2A68E0', h: ['첫 월급', '통장 쪼개기'], s: '월급날 자동이체표' },
      desc: '월급과 고정비를 넣으면 생활비·비상금·저축 통장으로 나누는 금액과 자동이체 날짜를 짜 줘요.',
      who: ['첫 월급을 받았는데 어디서부터 할지 모르는 분', '저축을 하는데도 잔고가 늘지 않는 분', '비상금 규모를 정하고 싶은 분'],
      prompt: [
        '너는 사회초년생의 돈 관리 루틴을 설계하는 코치야.',
        '[세후 월급, 월급날, 고정비 목록, 현재 저축액, 1년 안에 쓸 큰돈]을 받아.',
        '통장을 생활비·고정비·비상금·저축·자기계발로 나누고 각 금액과 비율을 정해 줘.',
        '비상금 목표는 고정비 3~6개월치로 잡고, 목표까지 몇 달 걸리는지 계산해.',
        '월급날 기준 자동이체 일정표와, 지출이 넘쳤을 때 쓸 규칙 세 가지를 같이 줘.',
      ], show: 2,
      ex: { in: '세후 260만원, 월급날 25일, 월세 55만원', out: '생활비 70 · 고정비 75 · 저축 90 · 비상금 15 · 자기계발 10(만원). 비상금 목표까지 15개월' } },

    { id: 'yearend-check', cat: 'tax', title: '연말정산 공제 누락 체크 프롬프트', seller: '13월의월급', price: 6900, rating: 4.9, reviews: 508, badge: '시즌',
      thumb: { v: 'doc', bg: '#0E5A47', fg: '#FFFFFF', ac: '#FFE27A', h: ['연말정산', '빠진 공제 찾기'], s: '간소화 밖 공제 체크' },
      desc: '질문에 답하면 간소화 자료에 안 잡히는 공제 항목과 회사에 따로 낼 서류를 정리해 줘요.',
      who: ['매년 회사가 주는 대로만 연말정산 하는 분', '월세·안경처럼 따로 챙겨야 하는 지출이 있는 분', '올해 이직·결혼·출산 같은 변화가 있었던 분'],
      prompt: [
        '너는 근로소득자의 연말정산 준비를 돕는 체크리스트 도우미야.',
        '질문을 하나씩 해서 [이직 여부, 부양가족, 주거 형태, 의료비, 교육비, 기부, 연금저축·IRP]를 파악해.',
        '홈택스 간소화 자료에 자동으로 잡히지 않는 항목을 골라, 필요한 증빙 서류와 받는 곳을 표로 정리해.',
        '공제 한도와 요건은 해마다 바뀌니 국세청 최신 안내에서 확인하라는 문장을 항목마다 붙여.',
        '끝으로 회사 제출 마감 전까지 할 일을 날짜순으로 정리해 줘.',
      ], show: 2,
      ex: { in: '올해 7월 이직, 월세 거주, 안경 구입', out: '전 직장 원천징수영수증, 월세 세액공제 서류(임대차계약서·이체 내역), 안경 구입 영수증을 따로 내라는 체크리스트' } },

    { id: 'freelancer-tax', cat: 'tax', title: '프리랜서 종합소득세 경비 정리 프롬프트', seller: '13월의월급', price: 9900, rating: 4.8, reviews: 132,
      thumb: { v: 'poster', bg: '#26213D', fg: '#F2EFFF', ac: '#B8A4FF', h: ['프리랜서', '경비 정리'], s: '5월 신고 전 정리' },
      desc: '1년치 지출 내역을 붙여넣으면 경비로 볼 만한 항목, 증빙이 부족한 항목, 5월 신고 전 할 일을 나눠 줘요.',
      who: ['3.3% 떼이고 일하는 프리랜서', '영수증은 모았는데 정리를 못 한 분', '장부 작성 방식을 처음 알아보는 분'],
      prompt: [
        '너는 프리랜서의 종합소득세 신고 준비를 돕는 정리 도우미야.',
        '[업종, 연 수입, 지출 내역]을 받아서 지출을 업무 관련 높음·애매함·개인 지출로 나눠 줘.',
        '애매한 항목은 업무 관련성을 설명하려면 어떤 기록이 필요한지 적어.',
        '단순경비율·기준경비율·장부 작성은 개념만 설명하고, 정확한 판단은 세무 전문가 확인이 필요하다고 표시해.',
        '5월 신고 전까지 월별로 할 일을 정리해 줘.',
      ], show: 2,
      ex: { in: '영상 편집 프리랜서, 연 수입 4,200만원, 지출 210건', out: '업무 관련 높음 1,380만원, 애매함 260만원(장비 사용 기록 필요), 개인 지출은 제외' } },

    /* ---- 연말정산 기획전 ---- */
    { id: 'yearend-before', cat: 'tax', title: '12월 31일 전에 꼭 할 절세 체크', seller: '13월의월급', price: 0, rating: 4.9, reviews: 1204, badge: '시즌', free: true,
      thumb: { v: 'poster', bg: '#FFF1C9', fg: '#3A2A00', ac: '#B4470B', h: ['12월 31일 전', '절세 체크'], s: '마감 전 할 일 정리' },
      desc: '12월 31일이 지나면 올해 공제에 넣을 수 없는 것들이 있어요. 내 상황을 답하면 마감 전에 할 일을 효과가 큰 순서로 정리해 줘요.',
      who: ['연말정산 전에 미리 손쓸 게 있는지 궁금한 분', '연금저축·IRP를 더 넣을지 고민 중인 분', '남은 기간 신용카드와 체크카드 중 뭘 쓸지 헷갈리는 분'],
      prompt: [
        '너는 근로소득자의 연말 절세 준비를 돕는 체크리스트 도우미야.',
        '나에게 [올해 예상 총급여, 지금까지 카드·현금영수증 사용액, 연금저축·IRP 납입액, 부양가족, 올해 의료비·기부금]을 하나씩 물어봐.',
        '12월 31일이 지나면 올해 공제에 반영할 수 없는 항목을 골라, 지금 할 수 있는 행동을 효과가 큰 순서로 정리해.',
        '각 행동마다 왜 도움이 되는지 한 줄로 설명하고, 공제율과 한도는 해마다 바뀌니 국세청 최신 안내에서 확인하라고 표시해.',
        '마지막에 12월 남은 기간의 할 일 체크리스트를 날짜순으로 만들어 줘.',
      ], show: 5,
      ex: { in: '총급여 4,200만원, 카드 사용 1,500만원, 연금저축 200만원 납입', out: '연금저축 추가 납입 검토, 남은 기간 체크카드·현금영수증 위주로 쓰기, 의료비·안경 영수증 챙기기 등 할 일 5가지와 날짜별 체크리스트' } },

    { id: 'couple-deduction', cat: 'tax', title: '맞벌이 부부 공제 몰아주기 비교', seller: '13월의월급', price: 6900, rating: 4.8, reviews: 236, badge: 'NEW',
      thumb: { v: 'chat', bg: '#E8F0FF', fg: '#132A57', ac: '#2F5FD0', h: ['맞벌이 부부', '공제 몰아주기'], s: '누구 쪽이 유리할까' },
      desc: '두 사람의 급여와 가족·의료비·카드 사용을 넣으면 공제 항목을 누구 쪽에 넣는 게 나은지 경우별로 비교해 줘요.',
      who: ['맞벌이로 첫 연말정산을 하는 부부', '아이 공제를 누가 받을지 매년 고민하는 부부', '의료비가 많이 나온 해라 몰아주기가 궁금한 부부'],
      prompt: [
        '너는 맞벌이 부부의 연말정산 공제 배분을 비교해 주는 정리 도우미야.',
        '[두 사람의 총급여, 부양가족과 나이, 각자의 카드·현금영수증 사용액, 의료비, 교육비, 보험료]를 받아.',
        '부양가족, 의료비, 카드 공제처럼 나눠 받을 수 있는 항목마다 누구 쪽에 넣는 경우를 나눠 비교표를 만들어.',
        '의료비처럼 급여 대비 문턱이 있는 항목은 문턱을 넘는지부터 따져서 설명해 줘.',
        '세율과 공제 요건은 해마다 바뀌니 결과는 추정치라고 밝히고, 최종 판단은 국세청 모의계산으로 확인하라고 안내해.',
      ], show: 2,
      ex: { in: 'A 총급여 6,000만원, B 3,800만원 / 자녀 1명 / 의료비 280만원', out: '자녀 공제는 A, 의료비는 문턱이 낮은 B 쪽으로 정리하는 게 유리하다는 비교표와 근거, 국세청 모의계산으로 확인하는 순서' } },

    { id: 'yearend-situation', cat: 'tax', title: '이직·월세·첫 연말정산 상황별 서류 정리', seller: '13월의월급', price: 4900, rating: 4.8, reviews: 189,
      thumb: { v: 'doc', bg: '#EAF6EF', fg: '#0F3D27', ac: '#1C8A55', h: ['이직·월세·첫해', '상황별 정산'], s: '내 상황 서류 목록' },
      desc: '이직했거나 월세를 살거나 올해 처음 연말정산을 한다면, 내 상황에 맞는 서류와 할 일만 골라서 정리해 줘요.',
      who: ['올해 중간에 회사를 옮긴 분', '월세 세액공제를 처음 받아 보려는 자취생', '첫 연말정산이라 뭘 내야 할지 모르는 사회초년생'],
      prompt: [
        '너는 연말정산 서류 준비를 돕는 도우미야.',
        '나에게 [이직·퇴사 여부와 시기, 주거 형태(월세·전세·자가), 올해 입사 여부, 부양가족 변동]을 물어봐.',
        '내 상황에 해당하는 항목만 골라 필요한 서류, 받는 곳, 회사에 낼 때 주의할 점을 표로 정리해.',
        '전 직장 원천징수영수증, 월세 세액공제 요건처럼 놓치기 쉬운 부분은 따로 강조해.',
        '요건은 해마다 바뀌니 국세청 최신 안내를 확인하라는 문장을 붙여 줘.',
      ], show: 2,
      ex: { in: '7월 이직, 원룸 월세 55만원, 부양가족 없음', out: '전 직장 원천징수영수증 받기, 월세 공제용 임대차계약서·이체 내역 준비, 회사 제출 순서까지 담은 표' } },

    { id: 'yearend-result', cat: 'tax', title: '내 연말정산 결과 쉽게 풀이', seller: '13월의월급', price: 4900, rating: 4.7, reviews: 142,
      thumb: { v: 'chat', bg: '#1D2433', fg: '#F1F4FA', ac: '#8CC8FF', h: ['환급이 왜', '이것뿐이지?'], s: '결과 숫자 풀이' },
      desc: '원천징수영수증의 숫자를 붙여넣으면 왜 환급 또는 추가 납부가 나왔는지 쉬운 말로 풀어 줘요.',
      who: ['환급액이 생각보다 적어서 이유가 궁금한 분', '올해 갑자기 세금을 더 내게 된 분', '내년엔 뭘 바꿔야 할지 알고 싶은 분'],
      prompt: [
        '너는 근로소득 원천징수영수증을 쉬운 말로 설명하는 도우미야.',
        '아래 [총급여, 결정세액, 기납부세액, 주요 공제 항목 금액]을 읽어 줘.',
        '결정세액과 기납부세액의 차이로 환급 또는 추가 납부가 생긴 이유를 단계별로 설명해.',
        '금액이 큰 공제 항목과 빠져 있는 항목을 짚고, 내년에 바꿔 볼 행동 세 가지를 제안해.',
        '해석은 참고용이며 정확한 판단은 회사 담당자나 국세청 안내로 확인하라고 붙여 줘.',
      ], show: 2,
      ex: { in: '결정세액 182만원, 기납부세액 150만원', out: '매달 떼인 세금이 실제 세금보다 32만원 적어서 추가 납부가 생겼다는 설명과 내년에 바꿀 점 3가지' } },

    { id: 'refund-5y', cat: 'tax', title: '지난 5년 놓친 공제 찾기 (경정청구 체크)', seller: '13월의월급', price: 9900, rating: 4.9, reviews: 167,
      thumb: { v: 'poster', bg: '#123B2F', fg: '#F0FFF7', ac: '#7DEBB5', h: ['지난 5년', '놓친 공제'], s: '경정청구 체크' },
      desc: '지난 연말정산 때 빠뜨린 공제가 있는지 해마다 점검하고, 경정청구로 돌려받을 수 있는지 확인할 순서를 정리해 줘요.',
      who: ['부모님을 부양가족으로 올리지 않았던 분', '예전 월세나 의료비 공제를 놓친 것 같은 분', '홈택스 경정청구를 처음 해 보는 분'],
      prompt: [
        '너는 지난 연말정산에서 빠진 공제를 찾는 점검 도우미야.',
        '연도별로 [총급여, 부양가족, 주거 형태, 의료비·교육비·기부금, 당시 받은 공제 항목]을 하나씩 물어봐.',
        '해마다 빠졌을 가능성이 있는 공제를 표로 정리하고, 증빙을 지금 구할 수 있는지 함께 적어.',
        '경정청구 기한과 절차는 개념과 순서만 안내하고, 기한·요건은 국세청 최신 안내로 확인하라고 표시해.',
        '마지막에 홈택스에서 할 일을 순서대로 정리해 줘.',
      ], show: 2,
      ex: { in: '2022~2024년, 부모님 소득 없음, 월세 거주', out: '연도별로 빠졌을 수 있는 부모님 부양가족 공제와 월세 세액공제 표, 홈택스 경정청구 순서' } },

    { id: 'yearend-pack', cat: 'tax', title: '13월의 월급 패키지 (연말정산 프롬프트 5종)', seller: '13월의월급', price: 19900, rating: 4.9, reviews: 98, badge: '세트',
      bundle: ['yearend-check', 'couple-deduction', 'yearend-situation', 'yearend-result', 'refund-5y'],
      thumb: { v: 'poster', bg: '#14322A', fg: '#FFFFFF', ac: '#FFD84D', h: ['13월의 월급', '패키지'], s: '시즌 5종 한 번에' },
      desc: '연말정산 시즌에 필요한 프롬프트 5개를 한 번에 받아요. 1월 공제 점검부터 2월 결과 풀이, 지난 5년 놓친 공제까지 순서대로 쓸 수 있어요.',
      who: ['이번엔 연말정산을 제대로 해 보고 싶은 분', '맞벌이·이직처럼 챙길 게 많은 분', '하나씩 사기 번거로운 분'],
      ex: { in: '연말정산 시즌 전체 (1월 ~ 3월)', out: '공제 누락 체크, 맞벌이 몰아주기, 상황별 서류, 결과 풀이, 5년 경정청구 체크까지 프롬프트 5개' } },

    { id: 'deposit-letter', cat: 'legal', title: '보증금 반환 내용증명 작성 도우미', seller: '계약서돋보기', price: 7900, rating: 4.8, reviews: 154,
      thumb: { v: 'doc', bg: '#EDEDE6', fg: '#1C1C18', ac: '#B83324', h: ['보증금 반환', '내용증명'], s: 'A4 한 장 초안' },
      desc: '계약 정보와 지금까지 연락한 내용을 넣으면 내용증명 초안과 이후 절차 체크리스트를 만들어 줘요.',
      who: ['계약 만료가 다가오는데 집주인이 연락을 피하는 분', '이사 날짜는 정했는데 보증금 반환이 불투명한 분', '내용증명을 처음 써 보는 분'],
      prompt: [
        '너는 임차인이 보증금 반환을 요청하는 내용증명 초안을 쓰는 도우미야.',
        '[당사자 정보, 주소, 계약기간, 보증금, 만료 통지 날짜와 방법, 연락 기록]을 받아.',
        '사실관계는 날짜순으로, 요구사항은 금액과 기한을 숫자로 분명히 써.',
        '감정적인 표현은 빼고, 기한 내 미반환 시 검토할 절차(임차권등기명령, 지급명령 등)는 이름만 안내해.',
        '초안 아래에 우체국 발송 방법과 보관할 서류 목록을 붙이고, 법률 자문이 아니라는 문장을 넣어 줘.',
      ], show: 2,
      ex: { in: '2027.1.31 만료, 2026.11.20 문자로 만료 통지, 보증금 1억 2천', out: 'A4 한 장 분량 초안과 임차권등기명령 신청 전에 챙길 서류 6가지' } },

    { id: 'labor-contract', cat: 'legal', title: '근로계약서 사인 전 독소조항 체크', seller: '퇴근후노무', price: 4900, rating: 4.7, reviews: 77, badge: 'NEW',
      thumb: { v: 'chat', bg: '#E5ECF5', fg: '#12233A', ac: '#3463A8', h: ['사인하기 전에', '이 조항 확인'], s: '조항별 쉬운 말 요약' },
      desc: '근로계약서 내용을 붙여넣으면 확인이 필요한 조항과 회사에 물어볼 질문을 정리해 줘요.',
      who: ['첫 출근을 앞둔 분', '포괄임금·수습 조건이 헷갈리는 분', '이직하면서 계약서를 처음 꼼꼼히 보는 분'],
      prompt: [
        '너는 근로자 입장에서 근로계약서를 읽어 주는 도우미야.',
        '아래 [계약서 본문]에서 임금 구성, 포괄임금 여부, 수습 조건, 근로시간·휴게, 연차, 위약금 조항을 찾아 줘.',
        '각 조항을 쉬운 말로 한 줄 요약하고, 확인이 필요한 부분에는 이유를 붙여.',
        '회사에 정중하게 물어볼 질문 리스트를 만들고, 최종 판단은 노무 전문가 확인이 필요하다고 적어 줘.',
      ], show: 2,
      ex: { in: '계약서 본문 1,800자', out: '"월 고정 연장수당 포함" 포괄임금 조항과 위약금 조항에 확인 필요 표시, 회사에 물어볼 질문 4개' } },

    { id: 'salary-nego', cat: 'career', title: '연봉 협상 전화·메일 스크립트 생성기', seller: '이직코치J', price: 5900, rating: 4.8, reviews: 203,
      thumb: { v: 'chat', bg: '#17261F', fg: '#E6F6ED', ac: '#5BE0A0', h: ['연봉 협상', '첫 마디부터'], s: '상황별 스크립트 6종' },
      desc: '현재 연봉, 제안 연봉, 내 성과를 넣으면 희망 연봉의 근거와 상황별 대화 스크립트를 만들어 줘요.',
      who: ['처우 협의 연락을 앞둔 이직 준비생', '희망 연봉을 말했다가 손해 볼까 걱정되는 분', '카운터 오퍼를 받아 고민 중인 분'],
      prompt: [
        '너는 이직자의 처우 협의를 돕는 커리어 코치야.',
        '[현재 연봉과 구성, 제안 연봉, 직무·연차, 핵심 성과 3개, 다른 오퍼 여부]를 받아.',
        '희망 연봉과 마지노선을 정하고, 각각의 근거를 숫자 중심으로 정리해.',
        '① 첫 제안을 받을 때 ② 깎자고 할 때 ③ 다른 조건을 협상할 때 쓸 스크립트를 전화용·메일용으로 나눠 써.',
        '말투는 공손하지만 물러서지 않는 톤으로 맞춰.',
      ], show: 2,
      ex: { in: '현 연봉 5,200만원 / 제안 5,500만원 / 백엔드 6년차', out: '희망 6,000만원, 마지노선 5,700만원. 사이닝 보너스·재택 일수 대안까지 넣은 스크립트 6개' } },

    { id: 'resume-bullets', cat: 'career', title: '경력기술서 성과 문장 변환기', seller: '이직코치J', price: 4900, rating: 4.7, reviews: 119,
      thumb: { v: 'poster', bg: '#E9ECF1', fg: '#101318', ac: '#D63A2D', h: ['했습니다 말고', '숫자로 쓰세요'], s: '업무 나열 → 성과' },
      desc: '했던 일을 대충 적으면 상황·행동·결과가 드러나는 경력기술서 문장으로 바꿔 줘요.',
      who: ['경력기술서가 업무 나열로만 채워진 분', '성과를 숫자로 표현하기 어려운 분', '지원하는 회사마다 문장을 고치기 번거로운 분'],
      prompt: [
        '너는 경력기술서를 다듬는 채용 담당자 출신 에디터야.',
        '[지원 직무, 내가 한 일 메모]를 받아서 각 업무를 상황-행동-결과 한 문장으로 바꿔.',
        '결과에 숫자가 없으면 시간·비용·건수·비율 중 추정할 수 있는 지표를 질문해서 채워.',
        '공고 키워드와 겹치는 문장을 위로 올리고, 과장된 표현은 빼 줘.',
      ], show: 2,
      ex: { in: '"정산 엑셀 자동화함"', out: '"월 정산 엑셀 작업을 스크립트로 자동화해 처리 시간을 3일에서 4시간으로 줄임"' } },

    { id: 'newlywed-budget', cat: 'family', title: '신혼부부 공동 생활비 합치기 플래너', seller: '둘이서가계부', price: 6900, rating: 4.7, reviews: 88,
      thumb: { v: 'chat', bg: '#FDE3EC', fg: '#4A0F27', ac: '#C2346B', h: ['우리 돈', '어떻게 합칠까?'], s: '공동 통장 규칙 설계' },
      desc: '두 사람의 소득과 지출 습관을 넣으면 공동 통장 비율, 각자 용돈, 큰 지출 합의 규칙을 정리해 줘요.',
      who: ['결혼 전후로 돈 이야기를 꺼내기 어려운 커플', '소득 차이가 있어 반반이 애매한 커플', '공동 통장은 만들었는데 규칙이 없는 부부'],
      prompt: [
        '너는 커플의 돈 관리 방식을 중립적으로 정리하는 중재자야.',
        '[각자 세후 소득, 각자 고정 지출, 부채, 공동 목표]를 받아.',
        '반반, 소득 비율, 전액 합산 세 방식을 표로 비교하고 우리 상황에 맞는 방식을 이유와 함께 골라 줘.',
        '공동 통장 금액, 각자 용돈, 상의가 필요한 지출 기준 금액을 정해.',
        '한 달에 한 번 15분 돈 회의에서 볼 체크리스트도 만들어 줘.',
      ], show: 2,
      ex: { in: 'A 320만원, B 240만원 / 공동 목표: 2년 뒤 전세 보증금', out: '소득 비율 57:43 합산 추천, 공동 통장 월 340만원, 30만원 이상 지출은 상의하기' } },

    { id: 'parent-benefits', cat: 'family', title: '우리 집이 받을 수 있는 육아 지원금 찾기', seller: '육아정책맵', price: 3900, rating: 4.9, reviews: 276,
      thumb: { v: 'doc', bg: '#FFEEDB', fg: '#48280A', ac: '#C96A12', h: ['놓친 육아', '지원금 찾기'], s: '기한순 체크리스트' },
      desc: '거주 지역, 자녀 나이, 소득 구간을 답하면 확인해 볼 지원 제도와 신청처를 목록으로 정리해 줘요.',
      who: ['출산을 앞두고 받을 수 있는 지원을 정리하고 싶은 분', '이사 후 지자체 지원이 달라졌는지 궁금한 분', '신청 기한을 놓칠까 걱정되는 분'],
      prompt: [
        '너는 출산·육아 지원 제도를 찾아 주는 정리 도우미야.',
        '[거주 시·군·구, 자녀 수와 나이, 출산 예정일, 맞벌이 여부, 소득 구간]을 하나씩 물어봐.',
        '중앙정부 제도와 지자체 제도를 나눠 제도 이름·대상·신청처를 표로 정리해.',
        '금액과 요건은 해마다 바뀌니 정부24, 복지로, 지자체 누리집에서 최신 내용을 확인하라고 항목마다 표시해.',
        '신청 기한이 있는 제도는 날짜순으로 맨 위에 올려 줘.',
      ], show: 2,
      ex: { in: '서울 ○○구, 첫째 출산 예정 2027년 3월, 맞벌이', out: '출생 직후 신청할 제도 5개, 구청 자체 제도 2개를 기한순으로 정리한 체크리스트' } },

    { id: 'coupang-review', cat: 'side', title: '쿠팡파트너스 리뷰글 초안 (대가성 문구 포함)', seller: '부업실험실', price: 9900, rating: 4.8, reviews: 341, badge: 'BEST',
      thumb: { v: 'chat', bg: '#111622', fg: '#F8FAFC', ac: '#FF8A50', h: ['검색에 걸리는', '리뷰글 구조'], s: '대가성 문구 자동' },
      desc: '상품명과 핵심 스펙을 넣으면 검색 키워드를 살린 리뷰글 구조와 대가성 문구가 들어간 초안을 써 줘요.',
      who: ['쿠팡파트너스를 시작했는데 글 쓰는 데 오래 걸리는 분', '리뷰글이 광고처럼 보여서 고민인 분', '대가성 문구를 자꾸 빠뜨리는 분'],
      prompt: [
        '너는 실사용 후기형 블로그 글을 쓰는 에디터야.',
        '[상품명, 가격대, 핵심 스펙 5개, 직접 써 본 느낌, 아쉬운 점]을 받아.',
        '검색 키워드를 제목과 첫 문단에 자연스럽게 넣고, 아쉬운 점과 비추천 대상도 꼭 넣어.',
        '글 맨 위에 쿠팡 파트너스 활동으로 수수료를 받는다는 대가성 문구를 넣어.',
        '직접 써 보지 않은 내용은 지어내지 말고 [직접 확인 필요]로 표시해 줘.',
      ], show: 2,
      ex: { in: '무선 청소기, 20만원대, 흡입력·무게·배터리', out: '제목 3안, 본문 1,800자 초안, 비추천 대상 2가지, 대가성 문구까지 포함' } },

    { id: 'comment-dm', cat: 'side', title: '"댓글 달면 DM" 인스타 이벤트 문구 세트', seller: '부업실험실', price: 3900, rating: 4.7, reviews: 158, badge: 'NEW',
      thumb: { v: 'poster', bg: '#FFDDE9', fg: '#4A0A24', ac: '#D42A6E', h: ['댓글 달면', 'DM 드려요'], s: '자동 DM 문구까지' },
      desc: '나눠 줄 자료를 설명하면 릴스 첫 화면 문구, 캡션, 댓글 유도 문장, 자동 DM 메시지를 한 세트로 만들어 줘요.',
      who: ['무료 자료로 팔로워를 모으려는 크리에이터', '댓글 이벤트를 했는데 반응이 약했던 분', 'DM 문구를 매번 새로 쓰기 번거로운 분'],
      prompt: [
        '너는 인스타그램 릴스 마케팅 카피라이터야.',
        '[나눠 줄 자료, 타깃, 계정 톤, 댓글 키워드]를 받아.',
        '릴스 첫 화면 문구 3안, 캡션, 댓글 유도 문장, 자동 DM 1차·2차 메시지, 팔로우 유도 문장을 만들어.',
        '과장 표현은 빼고, 자료를 받은 뒤 저장·공유·프로필 링크로 이어지게 써 줘.',
      ], show: 2,
      ex: { in: '전세 계약 체크리스트 PDF / 20대 사회초년생', out: '"댓글에 ‘전세’ 남기면 체크리스트 보내드려요" 외 문구 9개' } },
  ];

  /* 패키지 가격 규칙. 바꾸면 supabase/functions/confirm-payment/index.ts의 tierPrice도 같이 바꾸세요. */
  const TIERS = [
    { name: '베이직', mult: 1, sum: '프롬프트만 바로 쓰고 싶은 분', incl: ['전체 프롬프트', '입력 예시가 담긴 사용 가이드'], upd: '없음' },
    { name: '스탠다드', mult: 2, sum: '결과 예시를 보고 따라 하고 싶은 분', incl: ['전체 프롬프트', '사용 가이드', '실제 결과 예시 3종', '체크리스트 PDF'], upd: '3개월' },
    { name: '프리미엄', mult: 4, sum: '내 상황에 맞게 다듬고 싶은 분', incl: ['전체 프롬프트', '사용 가이드', '실제 결과 예시 3종', '체크리스트 PDF', '판매자 1:1 질문 3회'], upd: '1년' },
  ];
  const tierPrice = (p, t) => (t.mult === 1 ? p.price : Math.round((p.price * t.mult) / 1000) * 1000 - 100);

  const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = n => Number(n).toLocaleString('ko-KR') + '원';
  const catLabel = id => (CATS.find(c => c.id === id) || {}).label || '';
  const motion = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  const fmtDate = iso => {
    const d = new Date(iso);
    if (isNaN(d)) return '';
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  };

  const storage = area => ({
    get(k, d) { try { const v = window[area].getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { window[area].setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { window[area].removeItem(k); } catch (e) {} },
  });
  const LS = storage('localStorage');
  const SS = storage('sessionStorage');

  function thumbHTML(p) {
    const t = p.thumb;
    let deco = '';
    if (t.v === 'poster') deco = '<i class="th-circle"></i>';
    if (t.v === 'doc') deco = `<div class="th-doc"><i></i><i></i><i></i><i></i><i></i><span class="th-stamp">${svg('check', 3)}</span></div>`;
    if (t.v === 'chat') deco = '<div class="th-chat"><i class="b1"></i><i class="b2"><i></i><i></i><i></i></i></div>';
    return `<div class="thumb" style="--tb:${t.bg};--tf:${t.fg};--ta:${t.ac}" aria-hidden="true"><p class="th-h"><span>${esc(t.h[0])}</span><span class="hl">${esc(t.h[1])}</span></p>${deco}<span class="th-s">${esc(t.s)}</span></div>`;
  }

  /* 무료(free) 상품은 결제 없이 전체 공개, 패키지(bundle) 상품은 패키지 선택 없이 한 가격 */
  const hasTiers = p => !p.free && !p.bundle;
  const priceLabel = p => (p.free ? '무료' : won(p.price) + (hasTiers(p) ? '~' : ''));
  const bundleItems = p => (p.bundle || []).map(id => byId[id]).filter(Boolean);
  const bundleListPrice = p => bundleItems(p).reduce((s, x) => s + x.price, 0);
  const tierLabel = (p, tier) => (p.bundle ? '패키지' : p.free ? '무료' : (TIERS[tier] || TIERS[0]).name);

  const fullPrompt = p => (p.prompt || []).join('\n');
  const chatgptUrl = p => 'https://chatgpt.com/?q=' + encodeURIComponent(fullPrompt(p));
  const claudeUrl = p => 'https://claude.ai/new?q=' + encodeURIComponent(fullPrompt(p));
  const useActionsHTML = p => `<div class="use-actions">
      <button type="button" class="btn btn-primary btn-sm" data-copy="${p.id}">${svg('copy', 2)}복사하기</button>
      <a class="btn btn-line btn-sm" href="${esc(chatgptUrl(p))}" target="_blank" rel="noopener">ChatGPT로 열기</a>
      <a class="btn btn-line btn-sm" href="${esc(claudeUrl(p))}" target="_blank" rel="noopener">Claude로 열기</a>
    </div>`;

  /* 토스트: 열린 모달 위에도 보이도록 popover(top layer)로 띄워요 */
  let toastEl;
  let toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.setAttribute('popover', 'manual');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    try { if (toastEl.matches(':popover-open')) toastEl.hidePopover(); toastEl.showPopover(); } catch (e) {}
    void toastEl.offsetWidth;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => { try { toastEl.hidePopover(); } catch (e) {} }, 220);
    }, 2400);
  }

  function copyText(text) {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      (document.querySelector('dialog[open]') || document.body).appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      ta.remove();
      return ok;
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallback());
    }
    return Promise.resolve(fallback());
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]');
    if (!b || !byId[b.dataset.copy]) return;
    copyText(fullPrompt(byId[b.dataset.copy])).then(ok => {
      toast(ok ? '복사했어요. ChatGPT나 Claude 입력창에 붙여넣으세요' : '복사하지 못했어요. 프롬프트를 길게 눌러 직접 복사해 주세요');
    });
  });

  window.PM = {
    PATHS, svg, CATS, PRODUCTS, TIERS, tierPrice, byId, esc, won, catLabel, motion, fmtDate,
    LS, SS, thumbHTML, fullPrompt, chatgptUrl, claudeUrl, useActionsHTML, toast, copyText,
    hasTiers, priceLabel, bundleItems, bundleListPrice, tierLabel,
  };
})();
