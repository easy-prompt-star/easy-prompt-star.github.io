/* 결제 결과 페이지 (success.html, fail.html) */
(() => {
  const { byId, esc, won, svg, thumbHTML, useActionsHTML, fullPrompt, bundleItems, tierLabel } = window.PM;
  const store = window.PMStore;
  const $ = id => document.getElementById(id);
  const q = new URLSearchParams(location.search);
  const box = $('res');

  window.PMAuth.mountAccount($('acct'));

  const receiptHTML = (p, order, extra = '') => `<div class="receipt">
      ${thumbHTML(p)}
      <dl>
        <dt>상품</dt><dd>${esc(p.title)}</dd>
        <dt>구성</dt><dd>${esc(tierLabel(p, order.tier))}</dd>
        <dt>금액</dt><dd>${won(order.amount)}</dd>
        <dt>주문번호</dt><dd>${esc(order.orderId)}</dd>${extra}
      </dl>
    </div>`;

  function errorView(title, text, retry) {
    box.innerHTML = `<span class="res-icon bad">${svg('alert', 2)}</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(text)}</p>
      <div class="res-links">
        ${retry ? `<a class="btn btn-primary" href="${esc(retry)}">다시 결제하기</a>` : ''}
        <a class="btn btn-line" href="./">프롬프트 둘러보기</a>
      </div>`;
  }

  async function success() {
    const paymentKey = q.get('paymentKey');
    const orderId = q.get('orderId');
    const amount = q.get('amount');
    if (!paymentKey || !orderId || !amount) {
      errorView('결제 정보가 없어요', '결제창을 거치지 않고 이 페이지가 열렸어요. 주문하기에서 다시 시도해 주세요.');
      return;
    }
    await store.ready;
    const order = store.getOrder(orderId);
    const retry = order ? `checkout.html?product=${encodeURIComponent(order.productId)}&tier=${order.tier}` : '';
    try {
      const r = await store.confirmPayment({ paymentKey, orderId, amount });
      const p = byId[r.order.productId];
      document.title = `결제 완료 · ${p.title} · 프롬마켓`;
      box.innerHTML = `<span class="res-icon">${svg('check', 2.4)}</span>
        <h1>결제가 끝났어요</h1>
        <p class="lead">${p.bundle ? `프롬프트 ${p.bundle.length}개가 모두 열렸어요. 필요한 것부터 열어 보세요.` : '전체 프롬프트가 열렸어요. 복사해서 바로 써 보세요.'}</p>
        ${receiptHTML(p, r.order)}
        ${p.bundle
          ? `<ul class="inc-list">${bundleItems(p).map(x => `<li><a class="inc-item" href="./#lib-${x.id}">${thumbHTML(x)}<span class="inc-meta"><b>${esc(x.title)}</b><span>내 프롬프트에서 열기</span></span></a></li>`).join('')}</ul>`
          : `<pre class="prompt-full">${esc(fullPrompt(p))}</pre>${useActionsHTML(p)}`}
        <p class="tip">[대괄호] 안을 내 자료로 바꿔서 보내면 돼요. 이 프롬프트는 언제든 ‘내 프롬프트’에서 다시 열 수 있어요.</p>
        ${r.demo ? '<p class="mode-note">데모 모드라 토스페이먼츠 서버 승인(confirm) 단계는 건너뛰고 이 브라우저에 구매 기록만 남겼어요. Supabase를 연결하면 서버에서 금액을 검증하고 승인까지 처리해요.</p>' : ''}
        <div class="res-links">
          <a class="btn btn-primary" href="./#library">내 프롬프트 보기</a>
          <a class="btn btn-line" href="./">다른 프롬프트 둘러보기</a>
        </div>`;
    } catch (err) {
      errorView('결제를 승인하지 못했어요', err.message, retry);
    }
  }

  const FAIL_TEXT = {
    PAY_PROCESS_CANCELED: '결제를 취소했어요.',
    PAY_PROCESS_ABORTED: '결제가 중간에 멈췄어요. 잠시 후 다시 시도해 주세요.',
    REJECT_CARD_COMPANY: '카드사에서 결제를 거절했어요. 다른 카드나 결제 수단을 써 보세요.',
  };

  async function fail() {
    const code = q.get('code') || '';
    const message = q.get('message') || '';
    const orderId = q.get('orderId');
    await store.ready;
    const order = orderId ? store.getOrder(orderId) : null;
    const retry = order ? `checkout.html?product=${encodeURIComponent(order.productId)}&tier=${order.tier}` : '';
    const canceled = code === 'PAY_PROCESS_CANCELED';
    errorView(
      canceled ? '결제를 취소했어요' : '결제가 완료되지 않았어요',
      (FAIL_TEXT[code] || message || '알 수 없는 이유로 결제가 끝나지 않았어요.') + (code && !canceled ? ` (${code})` : ''),
      retry,
    );
  }

  if (document.body.dataset.page === 'success') success();
  else fail();
})();
