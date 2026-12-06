/* 프롬마켓 메인 페이지 */
(() => {
  const { CATS, PRODUCTS: P, TIERS, byId, esc, won, svg, catLabel, tierPrice, thumbHTML, toast, LS, SS, motion, fmtDate, useActionsHTML, fullPrompt,
    hasTiers, priceLabel, bundleItems, bundleListPrice, tierLabel } = window.PM;
  const store = window.PMStore;
  const $ = id => document.getElementById(id);

  const HEART = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" stroke-width="1.8" stroke-linejoin="round"/></svg>';
  const ROW1 = ['jeonse-check', 'special-terms', 'house-tour', 'rent-vs-buy'];
  /* 연말정산 기획전: 시기별 단계 (월은 1~12) */
  const SEASON = {
    pack: 'yearend-pack',
    phases: [
      { when: '지금 ~ 12/31', title: '올해 가기 전 절세', note: '12월이 지나면 올해 공제에 못 넣는 것들이 있어요', months: [12], items: ['yearend-before'],
        tips: ['연금저축·IRP 올해 납입액 확인하기', '남은 기간 결제 수단(신용·체크카드, 현금영수증) 정하기', '기부금·의료비·안경 영수증 모아 두기', '결혼·출산 등 부양가족 변동 메모하기'] },
      { when: '1월 중순 ~', title: '간소화 자료 점검', note: '홈택스 간소화 자료가 열리면 빠진 공제를 찾아요', months: [1], items: ['yearend-check', 'couple-deduction', 'yearend-situation'] },
      { when: '2월 ~ 3월', title: '결과 확인과 돌려받기', note: '환급·추가 납부 이유를 보고 지난해 놓친 것도 챙겨요', months: [2, 3], items: ['yearend-result', 'refund-5y'] },
    ],
  };
  const NOTE_CATS = new Set(['home', 'tax', 'legal', 'family']);
  const MSG = {
    ask: '판매자 문의는 정식 오픈 때 열려요',
    seller: '판매자 등록은 정식 오픈 때 열려요',
  };

  const state = { cat: 'all', q: '', sort: 'popular' };
  let saved = new Set((LS.get('prommarket.saved.v1', null) || LS.get('promit.saved.v1', [])).filter(id => byId[id]));
  const persistSaved = () => LS.set('prommarket.saved.v1', [...saved]);

  /* ---------- cards ---------- */
  function badgeHTML(p) {
    const own = !p.free && store.owned(p.id) ? '<span class="badge badge-owned">구매함</span>' : '';
    const free = p.free ? '<span class="badge badge-free">무료</span>' : '';
    const b = p.badge;
    if (!b) return own + free;
    const cls = b === 'BEST' ? 'badge-best' : b === 'NEW' ? 'badge-new' : b === '세트' ? 'badge-set' : 'badge-season';
    return own + free + `<span class="badge ${cls}">${esc(b)}</span>`;
  }

  function actionHTML(p) {
    if (p.free) return `<button type="button" class="quick-buy" data-open="${p.id}" aria-label="${esc(p.title)} 무료로 보기">무료로 보기</button>`;
    if (store.owned(p.id)) return p.bundle
      ? '<a class="quick-buy" href="#library">바로 열기</a>'
      : `<a class="quick-buy" href="#lib-${p.id}">바로 열기</a>`;
    return `<button type="button" class="quick-buy" data-buy="${p.id}" aria-label="${esc(p.title)} 바로 구매">바로 구매</button>`;
  }

  function cardHTML(p) {
    const action = actionHTML(p);
    return `<article class="card">
      ${thumbHTML(p)}
      <button type="button" class="card-hit" data-open="${p.id}" aria-label="${esc(p.title)} 자세히 보기"></button>
      <button type="button" class="save" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="찜하기">${HEART}</button>
      <div class="card-body">
        <div class="badges">${badgeHTML(p)}</div>
        <h3 class="card-title">${esc(p.title)}</h3>
        <div class="rating"><span class="st" aria-hidden="true">★</span><span class="sr">평점</span>${p.rating.toFixed(1)}<span class="cnt">(${p.reviews.toLocaleString('ko-KR')})</span></div>
        <div class="price-row"><span class="price">${priceLabel(p)}</span>${action}</div>
        <div class="seller"><span class="ava" aria-hidden="true">${esc(p.seller[0])}</span>${esc(p.seller)}</div>
      </div>
    </article>`;
  }

  const hay = p => (p.title + p.desc + p.seller + catLabel(p.cat) + p.thumb.h.join('') + p.thumb.s).toLowerCase().replace(/\s+/g, '');

  function list() {
    let arr = P.slice();
    if (state.cat === 'saved') arr = arr.filter(p => saved.has(p.id));
    else if (state.cat !== 'all') arr = arr.filter(p => p.cat === state.cat);
    if (state.q) {
      const q = state.q.toLowerCase().replace(/\s+/g, '');
      arr = arr.filter(p => hay(p).includes(q));
    }
    const idx = p => P.indexOf(p);
    const s = state.sort;
    arr.sort((a, b) =>
      s === 'rating' ? (b.rating - a.rating) || (b.reviews - a.reviews)
      : s === 'price' ? (a.price - b.price) || (b.reviews - a.reviews)
      : s === 'new' ? ((b.badge === 'NEW') - (a.badge === 'NEW')) || (idx(a) - idx(b))
      : b.reviews - a.reviews);
    return arr;
  }

  function renderGrid() {
    const arr = list();
    $('grid').innerHTML = arr.map(cardHTML).join('');
    $('gridCount').textContent = arr.length;
    $('gridTitle').textContent = state.q ? `‘${state.q}’ 검색 결과`
      : state.cat === 'saved' ? '찜한 프롬프트'
      : state.cat === 'all' ? '전체 프롬프트' : catLabel(state.cat);
    $('clearQ').hidden = !state.q;
    $('empty').hidden = arr.length > 0;
    $('emptyMsg').textContent = state.cat === 'saved' && !state.q
      ? '아직 찜한 프롬프트가 없어요. 카드 오른쪽 위 하트를 눌러 담아 보세요.'
      : '조건에 맞는 프롬프트가 아직 없어요. 다른 키워드로 찾아보거나 전체를 둘러보세요.';
    document.querySelectorAll('#catbar [data-cat], #tiles [data-cat]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat));
    });
  }

  function renderRows() {
    $('row1').innerHTML = ROW1.map(id => cardHTML(byId[id])).join('');
  }

  /* ---------- 연말정산 기획전 ---------- */
  function miniHTML(p) {
    return `<article class="mini">
      <div class="mini-th">${thumbHTML(p)}</div>
      <div class="mini-body">
        <div class="badges">${badgeHTML(p)}</div>
        <h4 class="mini-title">${esc(p.title)}</h4>
        <div class="price-row"><span class="price">${priceLabel(p)}</span>${actionHTML(p)}</div>
      </div>
      <button type="button" class="card-hit" data-open="${p.id}" aria-label="${esc(p.title)} 자세히 보기"></button>
    </article>`;
  }

  function seasonState(now = new Date()) {
    const m = now.getMonth() + 1;
    const idx = SEASON.phases.findIndex(ph => ph.months.includes(m));
    let msg;
    if (m === 12) {
      const today = new Date(now.getFullYear(), 11, now.getDate());
      const d = Math.round((new Date(now.getFullYear(), 11, 31) - today) / 86400000);
      msg = d === 0 ? '오늘이 <b>올해 절세 마감일</b>이에요' : `12월 31일 절세 마감까지 <b>D-${d}</b>`;
    } else if (m === 1) msg = '지금은 <b>간소화 자료 점검</b> 시기예요';
    else if (m === 2 || m === 3) msg = '지금은 <b>결과 확인</b> 시기예요';
    else msg = '미리 준비할수록 <b>13월의 월급</b>이 달라져요';
    return { idx, msg, urgent: m === 12 };
  }

  function renderSeason() {
    const { idx, msg, urgent } = seasonState();
    $('seasonDday').innerHTML = msg;
    $('seasonDday').classList.toggle('urgent', urgent);
    $('phases').innerHTML = SEASON.phases.map((ph, i) => `<li class="phase${i === idx ? ' is-now' : ''}">
        <div class="phase-head">
          <span class="phase-when"><i class="phase-dot" aria-hidden="true"></i>${esc(ph.when)}${i === idx ? '<em class="now-pill">지금</em>' : ''}</span>
          <h3>${esc(ph.title)}</h3>
          <p>${esc(ph.note)}</p>
        </div>
        <div class="phase-list">${ph.items.map(id => miniHTML(byId[id])).join('')}</div>
        ${ph.tips ? `<div class="phase-tips"><b>12월에 할 일</b><ul>${ph.tips.map(t => `<li>${svg('check', 2.4)}<span>${esc(t)}</span></li>`).join('')}</ul></div>` : ''}
      </li>`).join('');
    const pk = byId[SEASON.pack];
    const list = bundleListPrice(pk);
    const own = store.owned(pk.id);
    $('pack').innerHTML = `
      <div class="pack-th">${thumbHTML(pk)}</div>
      <div class="pack-body">
        <p class="pack-eyebrow">세트로 사면 ${Math.round((1 - pk.price / list) * 100)}% 아껴요</p>
        <h3>${esc(pk.title)}</h3>
        <ul class="pack-items">${bundleItems(pk).map(x => `<li>${svg('check', 2.4)}<span>${esc(x.title)}</span></li>`).join('')}</ul>
      </div>
      <div class="pack-buy">
        <div class="pack-price"><s><span class="sr">따로 사면</span>${won(list)}</s><b>${won(pk.price)}</b></div>
        ${own
          ? '<a class="btn btn-primary btn-lg" href="#library">내 프롬프트에서 열기</a>'
          : `<button type="button" class="btn btn-primary btn-lg" data-buy="${pk.id}">패키지 바로 구매</button>`}
        <button type="button" class="btn btn-line btn-lg" data-open="${pk.id}">구성 자세히 보기</button>
      </div>`;
  }

  function renderStatic() {
    $('catbar').innerHTML = CATS.map(c => `<button type="button" class="cat-tab" data-cat="${c.id}" data-jump aria-pressed="false">${esc(c.label)}</button>`).join('');
    $('tiles').innerHTML = CATS.map(c => {
      const bcls = c.badge === '시즌' ? ' season' : c.badge === 'NEW' ? ' new' : '';
      return `<button type="button" class="tile" data-cat="${c.id}" data-jump aria-pressed="false" style="--hue:${c.hue}">
        ${c.badge ? `<span class="tile-badge${bcls}">${esc(c.badge)}</span>` : ''}
        <span class="tile-ic">${svg(c.icon)}</span>
        <span class="tile-label">${esc(c.label).replace('·', '·<wbr>')}</span>
      </button>`;
    }).join('');
    $('savedCount').textContent = saved.size;
  }

  function renderHeroBuy() {
    document.querySelectorAll('.demo [data-buy]').forEach(b => {
      b.textContent = store.owned(b.dataset.buy) ? '바로 열기' : '바로 구매';
    });
  }

  const renderCards = () => { renderRows(); renderSeason(); renderGrid(); renderHeroBuy(); };

  /* ---------- search & filters ---------- */
  const inputs = [$('q-top'), $('q-hero')];
  function syncInputs(except) { inputs.forEach(i => { if (i !== except) i.value = state.q; }); }
  function setCat(c) { state.cat = c; state.q = ''; syncInputs(); renderGrid(); }
  function setQ(v, except) { state.q = v.trim(); if (state.q) state.cat = 'all'; syncInputs(except); renderGrid(); }
  function jump() { $('all').scrollIntoView({ behavior: motion(), block: 'start' }); }

  function toggleSave(id) {
    const on = !saved.has(id);
    if (on) saved.add(id); else saved.delete(id);
    persistSaved();
    document.querySelectorAll(`[data-save="${id}"]`).forEach(b => b.setAttribute('aria-pressed', String(on)));
    $('savedCount').textContent = saved.size;
    toast(on ? '찜 목록에 담았어요' : '찜 목록에서 뺐어요');
    if (state.cat === 'saved') renderGrid();
  }

  /* ---------- buying ---------- */
  function goCheckout(id, tier) {
    location.href = `checkout.html?product=${encodeURIComponent(id)}&tier=${tier}`;
  }

  function startBuy(id, tier = 0) {
    const p = byId[id];
    if (!p) return;
    if (p.free) { openDetail(id); return; }
    if (!hasTiers(p)) tier = 0;
    if (store.owned(id)) { location.hash = p.bundle ? 'library' : 'lib-' + id; return; }
    if (!store.user) {
      SS.set('pm.intent', { productId: id, tier });
      window.PMAuth.open({
        reason: '구매하려면 로그인이 필요해요. 카카오로 3초면 끝나요.',
        then: () => { SS.del('pm.intent'); goCheckout(id, tier); },
      });
      return;
    }
    goCheckout(id, tier);
  }

  /* ---------- detail dialog ---------- */
  const dlg = $('detail');
  let current = null;
  let lastFocus = null;

  const selectedTier = () => {
    const c = dlg.querySelector('input[name="tier"]:checked');
    return Number(c ? c.value : 0);
  };

  const liCheck = text => `<li>${svg('check', 2.4)}<span>${esc(text)}</span></li>`;

  function updateTier() {
    if (!current) return;
    const p = current;
    let price;
    let name;
    if (p.bundle) {
      const list = bundleListPrice(p);
      price = won(p.price);
      name = '패키지';
      $('tPrice').textContent = price;
      $('tSum').textContent = `따로 사면 ${won(list)}, 세트로 사면 ${won(list - p.price)} 아껴요`;
      $('tIncl').innerHTML = bundleItems(p).map(x => liCheck(x.title)).join('');
      $('tUpd').textContent = '1년';
    } else {
      const t = TIERS[selectedTier()];
      price = won(tierPrice(p, t));
      name = t.name;
      $('tPrice').textContent = price;
      $('tSum').textContent = t.sum;
      $('tIncl').innerHTML = t.incl.map(liCheck).join('');
      $('tUpd').textContent = t.upd;
    }
    $('buyBtn').textContent = `${price} 결제하기`;

    const bar = $('barBuy');
    delete bar.dataset.copy;
    const own = !p.free && store.owned(p.id);
    if (p.free) {
      $('bTier').textContent = '무료 프롬프트';
      $('bPrice').textContent = '0원';
      bar.textContent = '복사하기';
      bar.dataset.copy = p.id;
    } else if (own) {
      $('bTier').textContent = '구매함';
      $('bPrice').textContent = own.via ? '패키지' : tierLabel(p, own.tier);
      bar.textContent = '바로 열기';
    } else {
      $('bTier').textContent = name;
      $('bPrice').textContent = price;
      bar.textContent = '결제하기';
    }
  }

  function renderDetailState() {
    const p = current;
    const own = p.free ? null : store.owned(p.id);
    const open = Boolean(p.free || own);
    $('buyArea').hidden = open || !hasTiers(p);
    ['tierCard', 'buyActions', 'assure'].forEach(id => { $(id).hidden = open; });
    $('ownedArea').hidden = !own;
    $('freeBox').hidden = !p.free;

    if (p.bundle) {
      $('dPv').hidden = true;
      $('dIncluded').hidden = false;
      $('dPvTitle').textContent = `포함된 프롬프트 ${p.bundle.length}개`;
      $('dIncluded').innerHTML = bundleItems(p).map(x => `<li>
          <button type="button" class="inc-item" data-open="${x.id}">
            ${thumbHTML(x)}
            <span class="inc-meta"><b>${esc(x.title)}</b><span>따로 사면 ${priceLabel(x)}</span></span>
          </button>
        </li>`).join('');
      $('dUse').innerHTML = '';
    } else {
      $('dPv').hidden = false;
      $('dIncluded').hidden = true;
      const lockedFrom = open ? p.prompt.length : p.show;
      $('dPreview').innerHTML = p.prompt.map((l, i) => i < lockedFrom
        ? `<li><span class="ln-no">${i + 1}</span><span class="ln-tx">${esc(l)}</span></li>`
        : `<li class="lk" aria-hidden="true"><span class="ln-no">${i + 1}</span><span class="ln-tx">${esc(l)}</span></li>`).join('');
      $('dLines').textContent = `${p.prompt.length}줄`;
      $('dPvTitle').textContent = p.free ? '전체 프롬프트 (무료 공개)' : own ? '전체 프롬프트' : '프롬프트 미리보기';
      $('dLockBar').hidden = open;
      $('dLock').textContent = `나머지 ${p.prompt.length - p.show}줄은 결제하면 바로 열려요`;
      $('dUse').innerHTML = open ? useActionsHTML(p) : '';
    }

    if (own) {
      $('ownedInfo').textContent = own.via
        ? `${byId[own.via].title}에 들어 있어요 · ${fmtDate(own.at)} 구매`
        : `${tierLabel(p, own.tier)} · ${fmtDate(own.at)} 구매`;
      $('ownedOpen').href = p.bundle ? '#library' : '#lib-' + p.id;
    }
    updateTier();
  }

  function openDetail(id, fromHash) {
    const p = byId[id];
    if (!p) return;
    current = p;
    $('dCrumb').textContent = catLabel(p.cat);
    $('dHead').innerHTML = `${thumbHTML(p)}
      <div class="dh-text">
        <div class="badges">${badgeHTML(p)}</div>
        <h2 id="dTitle">${esc(p.title)}</h2>
        <div class="dh-meta">
          <span class="rating"><span class="st" aria-hidden="true">★</span><span class="sr">평점</span>${p.rating.toFixed(1)}<span class="cnt">(${p.reviews.toLocaleString('ko-KR')})</span></span>
          <span class="seller"><span class="ava" aria-hidden="true">${esc(p.seller[0])}</span>${esc(p.seller)}</span>
        </div>
      </div>`;
    $('dDesc').textContent = p.desc;
    $('dWho').innerHTML = p.who.map(w => `<li><span class="ck">${svg('check', 3)}</span><span>${esc(w)}</span></li>`).join('');
    $('dExIn').textContent = p.ex.in;
    $('dExOut').textContent = p.ex.out;
    $('dNote').hidden = !NOTE_CATS.has(p.cat);
    const n = P.filter(x => x.seller === p.seller).length;
    $('dSeller').innerHTML = `<span class="ava" aria-hidden="true">${esc(p.seller[0])}</span><div><b>${esc(p.seller)}</b>이 판매자의 프롬프트 ${n}개</div>`;
    $('tier-basic').checked = true;
    renderDetailState();
    $('dMain').scrollTop = 0;
    $('dBody').scrollTop = 0;
    if (!dlg.open) {
      lastFocus = document.activeElement;
      dlg.showModal();
      dlg.querySelector('[data-close="detail"]').focus();
    }
    if (!fromHash && location.hash !== '#p-' + id) location.hash = 'p-' + id;
  }

  const clearHash = re => {
    if (re.test(location.hash)) {
      try { history.replaceState(null, '', location.href.split('#')[0]); } catch (e) {}
    }
  };

  dlg.addEventListener('change', e => { if (e.target.name === 'tier') updateTier(); });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    current = null;
    clearHash(/^#p-/);
    if (lastFocus && document.contains(lastFocus) && !document.querySelector('dialog[open]')) lastFocus.focus({ preventScroll: true });
  });
  $('buyBtn').addEventListener('click', () => { if (current) startBuy(current.id, selectedTier()); });
  $('barBuy').addEventListener('click', () => {
    if (!current || current.free) return; // 무료는 data-copy로 복사돼요
    if (store.owned(current.id)) location.hash = current.bundle ? 'library' : 'lib-' + current.id;
    else startBuy(current.id, selectedTier());
  });

  /* ---------- library dialog ---------- */
  const lib = $('library');

  function renderLibrary(focusId) {
    const body = $('libBody');
    if (!store.user) {
      body.innerHTML = `<div class="lib-empty">
        <p>로그인하면 구매한 프롬프트를 여기서 바로 열 수 있어요.</p>
        <button type="button" class="btn btn-primary" data-auth-open>로그인하기</button>
      </div>`;
      return;
    }
    const items = store.ownedList();
    if (!items.length) {
      body.innerHTML = `<div class="lib-empty">
        <p>아직 구매한 프롬프트가 없어요. 결과 예시를 보고 마음에 드는 걸 골라 보세요.</p>
        <button type="button" class="btn btn-primary" data-close="library">프롬프트 둘러보기</button>
      </div>`;
      return;
    }
    const openId = focusId || items[0].productId;
    body.innerHTML = `<div class="lib-list">${items.map(x => {
      const p = byId[x.productId];
      const t = x.via ? byId[x.via].title : tierLabel(p, x.tier);
      return `<details class="lib-item" id="libitem-${p.id}"${p.id === openId ? ' open' : ''}>
        <summary>
          ${thumbHTML(p)}
          <span class="lib-meta"><b>${esc(p.title)}</b><span>${esc(t)} · ${fmtDate(x.at)} 구매</span></span>
          <span class="chev">${svg('chev', 2)}</span>
        </summary>
        <div class="lib-content">
          <pre class="prompt-full">${esc(fullPrompt(p))}</pre>
          ${useActionsHTML(p)}
          <p class="tip">[대괄호] 안을 내 자료로 바꿔서 보내면 돼요. ‘열기’ 버튼은 프롬프트가 입력창에 채워진 채로 열려요.</p>
        </div>
      </details>`;
    }).join('')}</div>`;
    if (focusId) {
      const el = $('libitem-' + focusId);
      if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest' }));
    }
  }

  function openLibrary(focusId) {
    renderLibrary(focusId);
    if (!lib.open) {
      lastFocus = lastFocus || document.activeElement;
      lib.showModal();
    }
  }

  lib.addEventListener('click', e => { if (e.target === lib) lib.close(); });
  lib.addEventListener('close', () => clearHash(/^#(library|lib-)/));

  /* ---------- hash routes: #p-<id>, #library, #lib-<id> ---------- */
  function fromHash() {
    const h = location.hash.slice(1);
    let m = h.match(/^p-([a-z0-9-]+)$/);
    if (m && byId[m[1]]) {
      if (lib.open) lib.close();
      if (!(dlg.open && current && current.id === m[1])) openDetail(m[1], true);
      return;
    }
    m = h.match(/^lib-([a-z0-9-]+)$/);
    if (h === 'library' || (m && byId[m[1]])) {
      if (dlg.open) dlg.close();
      openLibrary(m ? m[1] : null);
      return;
    }
    if (dlg.open) dlg.close();
    if (lib.open) lib.close();
  }
  addEventListener('hashchange', fromHash);

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('button, a');
    if (!t) return;
    const d = t.dataset;
    if (d.open) { openDetail(d.open); return; }
    if (d.buy) { startBuy(d.buy, 0); return; }
    if (d.save) { toggleSave(d.save); return; }
    if (d.cat) { setCat(d.cat); if ('jump' in d) jump(); return; }
    if (d.q) { setQ(d.q); jump(); return; }
    if (d.toast) { toast(MSG[d.toast]); return; }
    if ('reset' in d) { setCat('all'); return; }
    if (d.jumpTo) {
      if (d.close) $(d.close).close();
      $(d.jumpTo).scrollIntoView({ behavior: motion(), block: 'start' });
      return;
    }
    if (d.close) { $(d.close).close(); return; }
    if ('authOpen' in d) { window.PMAuth.open({ tab: 'signin' }); return; }
    if ('jumpSell' in d) { $('sell').scrollIntoView({ behavior: motion(), block: 'start' }); return; }
    if ('focusSearch' in d) {
      window.scrollTo({ top: 0, behavior: motion() });
      setTimeout(() => $('q-hero').focus({ preventScroll: true }), 300);
      return;
    }
    if ('home' in d) { e.preventDefault(); setCat('all'); window.scrollTo({ top: 0, behavior: motion() }); }
  });

  document.querySelectorAll('.js-search').forEach(f => {
    const input = f.querySelector('input');
    f.addEventListener('submit', e => { e.preventDefault(); setQ(input.value, input); jump(); });
    input.addEventListener('input', () => setQ(input.value, input));
  });
  $('sort').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });

  /* ---------- boot ---------- */
  renderStatic();
  renderCards();
  window.PMAuth.mountAccount($('acct'));

  store.subscribe(() => {
    renderCards();
    if (dlg.open && current) renderDetailState();
    if (lib.open) renderLibrary();
  });

  store.ready.then(() => {
    // 카카오 로그인에서 돌아왔다면 하려던 구매를 이어서 해요
    const intent = SS.get('pm.intent', null);
    if (intent && store.user && byId[intent.productId]) {
      SS.del('pm.intent');
      goCheckout(intent.productId, intent.tier || 0);
      return;
    }
    fromHash();
  });
})();
