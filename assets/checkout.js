/* 주문하기 페이지: 토스페이먼츠 결제위젯(SDK v2) */
(() => {
  const { byId, TIERS, esc, won, svg, thumbHTML, tierPrice, hasTiers, bundleItems, bundleListPrice, tierLabel } = window.PM;
  const store = window.PMStore;
  const cfg = window.PM_CONFIG || {};
  const $ = id => document.getElementById(id);
  const TOSS_SDK = 'https://js.tosspayments.com/v2/standard';

  window.PMAuth.mountAccount($('acct'));

  const q = new URLSearchParams(location.search);
  const p = byId[q.get('product')];
  if (!p) {
    $('co').innerHTML = `<div class="res-card">
      <span class="res-icon bad">${svg('alert', 2)}</span>
      <h1>상품을 찾을 수 없어요</h1>
      <p class="lead">주소가 잘못됐거나 판매가 끝난 프롬프트예요.</p>
      <div class="res-links"><a class="btn btn-primary" href="./">프롬프트 둘러보기</a></div>
    </div>`;
    return;
  }

  if (p.free) {
    $('co').innerHTML = `<div class="res-card">
      <span class="res-icon">${svg('check', 2.4)}</span>
      <h1>무료 프롬프트예요</h1>
      <p class="lead">${esc(p.title)}은 결제 없이 바로 볼 수 있어요.</p>
      <div class="res-links"><a class="btn btn-primary" href="./#p-${p.id}">전체 프롬프트 보기</a></div>
    </div>`;
    return;
  }

  const tiered = hasTiers(p);
  let tier = tiered ? Math.min(2, Math.max(0, parseInt(q.get('tier'), 10) || 0)) : 0;
  $('coTiers').hidden = !tiered;
  let widgets = null;
  let widgetsFor = null;
  let initing = null;
  let methodsWidget = null;
  let agreementWidget = null;
  let paying = false;
  const amount = () => tierPrice(p, TIERS[tier]);
  document.title = `주문하기 · ${p.title} · 프롬마켓`;

  function renderItem() {
    const li = x => `<li>${svg('check', 2.4)}<span>${esc(x)}</span></li>`;
    if (p.bundle) {
      const list = bundleListPrice(p);
      $('coItem').innerHTML = `${thumbHTML(p)}<div><b>${esc(p.title)}</b><span>${esc(p.seller)} · 프롬프트 ${p.bundle.length}개 세트</span></div>`;
      $('coIncl').innerHTML = bundleItems(p).map(x => li(x.title)).join('');
      $('sumItem').textContent = won(list);
      $('sumDiscLabel').textContent = '세트 할인';
      $('sumDisc').textContent = '-' + won(list - p.price);
    } else {
      const t = TIERS[tier];
      $('coItem').innerHTML = `${thumbHTML(p)}<div><b>${esc(p.title)}</b><span>${esc(p.seller)} · ${esc(tierLabel(p, tier))} 패키지</span></div>`;
      $('co-tier-' + tier).checked = true;
      $('coIncl').innerHTML = t.incl.map(li).join('');
      $('sumItem').textContent = won(amount());
    }
    $('sumTotal').textContent = won(amount());
    if (!paying) $('payBtn').textContent = `${won(amount())} 결제하기`;
  }

  document.querySelectorAll('input[name="tier"]').forEach(r => r.addEventListener('change', async () => {
    tier = Number(r.value);
    renderItem();
    try { history.replaceState(null, '', `?product=${encodeURIComponent(p.id)}&tier=${tier}`); } catch (e) {}
    if (widgets) {
      try { await widgets.setAmount({ currency: 'KRW', value: amount() }); }
      catch (err) { showErr('결제 금액을 바꾸지 못했어요. 새로고침해 주세요.'); }
    }
  }));

  function showErr(text) {
    $('payErr').hidden = !text;
    $('payErr').textContent = text || '';
  }

  function setReady(on) {
    $('payBtn').disabled = !on;
  }

  function loadToss() {
    if (window.TossPayments) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = TOSS_SDK;
      s.onload = resolve;
      s.onerror = () => reject(new Error('결제 모듈을 불러오지 못했어요. 네트워크를 확인해 주세요.'));
      document.head.appendChild(s);
    });
  }

  async function initWidgets() {
    const key = store.customerKey();
    if (widgets && widgetsFor === key) return;
    if (initing && initing.key === key) return initing.promise;
    const run = (async () => {
      setReady(false);
      showErr('');
      $('payLoading').hidden = false;
      try {
        await loadToss();
        [methodsWidget, agreementWidget].forEach(w => { try { if (w) w.destroy(); } catch (e) {} });
        $('payment-method').innerHTML = '';
        $('agreement').innerHTML = '';
        const toss = window.TossPayments(cfg.tossClientKey);
        widgets = toss.widgets({ customerKey: key });
        widgetsFor = key;
        await widgets.setAmount({ currency: 'KRW', value: amount() });
        [methodsWidget, agreementWidget] = await Promise.all([
          widgets.renderPaymentMethods({ selector: '#payment-method', variantKey: 'DEFAULT' }),
          widgets.renderAgreement({ selector: '#agreement', variantKey: 'AGREEMENT' }),
        ]);
        setReady(true);
      } catch (err) {
        widgets = null;
        widgetsFor = null;
        showErr('결제창을 불러오지 못했어요. ' + ((err && err.message) || ''));
      } finally {
        $('payLoading').hidden = true;
        initing = null;
      }
    })();
    initing = { key, promise: run };
    return run;
  }

  function renderBuyer() {
    const u = store.user;
    if (!u) {
      $('coBuyer').innerHTML = `<div class="gate">
        <p>로그인하면 바로 결제를 이어갈 수 있어요. 카카오로 3초면 끝나요.</p>
        <button type="button" class="btn btn-primary" id="gateLogin">로그인하고 계속하기</button>
      </div>`;
      $('gateLogin').addEventListener('click', () => window.PMAuth.open({ reason: '결제하려면 로그인이 필요해요.' }));
      $('payBlock').hidden = true;
      setReady(false);
      return;
    }
    const own = store.owned(p.id);
    if (own) {
      $('coBuyer').innerHTML = `<div class="gate">
        <p><b>${esc(u.name)}</b>님은 이미 ${own.via ? `${esc(byId[own.via].title)}로` : '이 프롬프트를'} 구매했어요.</p>
        <a class="btn btn-primary" href="./${p.bundle ? '#library' : '#lib-' + p.id}">내 프롬프트에서 열기</a>
      </div>`;
      $('payBlock').hidden = true;
      setReady(false);
      return;
    }
    $('coBuyer').innerHTML = `<dl class="buyer"><dt>이름</dt><dd>${esc(u.name)}</dd><dt>이메일</dt><dd>${esc(u.email)}</dd></dl>`;
    $('payBlock').hidden = false;
    initWidgets();
  }

  $('payBtn').addEventListener('click', async () => {
    if (!widgets || paying || !store.user) return;
    paying = true;
    setReady(false);
    showErr('');
    $('payBtn').textContent = '결제창 여는 중…';
    try {
      const order = await store.createOrder(p.id, tier);
      const base = location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
      const req = {
        orderId: order.orderId,
        orderName: order.orderName,
        successUrl: base + 'success.html',
        failUrl: base + 'fail.html',
      };
      if (store.user.email) req.customerEmail = store.user.email;
      if (store.user.name) req.customerName = store.user.name.slice(0, 100);
      await widgets.requestPayment(req);
    } catch (err) {
      const canceled = err && /CANCEL/.test(err.code || '');
      showErr(canceled ? '결제를 취소했어요. 준비되면 다시 눌러 주세요.' : ((err && err.message) || '결제를 시작하지 못했어요.'));
    } finally {
      paying = false;
      setReady(Boolean(widgets));
      $('payBtn').textContent = `${won(amount())} 결제하기`;
    }
  });

  renderItem();
  $('coBuyer').innerHTML = '<div class="loading-row"><span class="spinner" aria-hidden="true"></span>계정을 확인하고 있어요</div>';
  store.subscribe(renderBuyer);
  store.ready.then(renderBuyer);
})();
