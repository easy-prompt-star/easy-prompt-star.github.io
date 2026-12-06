/* 계정과 구매 기록. config.js에 Supabase가 설정돼 있으면 실제 회원(live),
   비어 있으면 이 브라우저에만 저장하는 데모 모드(demo)로 동작해요. */
(function () {
  const cfg = window.PM_CONFIG || {};
  const { LS, byId, tierPrice, TIERS, hasTiers } = window.PM;
  const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  const live = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);

  let sb = null;
  let user = null;
  let purchases = [];
  const subs = new Set();
  const emit = () => subs.forEach(fn => { try { fn(user); } catch (e) { console.error(e); } });

  const loadScript = src => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error('스크립트를 불러오지 못했어요: ' + src));
    document.head.appendChild(s);
  });

  const fromSb = u => {
    if (!u) return null;
    const m = u.user_metadata || {};
    return { id: u.id, email: u.email || '', name: m.name || m.full_name || m.nickname || (u.email ? u.email.split('@')[0] : '회원') };
  };

  async function sha(text) {
    try {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
    } catch (e) {
      let h = 0;
      for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      return (h.toString(16) + '0'.repeat(32)).slice(0, 32);
    }
  }

  const need = () => { if (live && !sb) throw new Error('로그인 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); };

  const demoKey = () => 'pm.demo.purchases.' + (user ? user.id : '');

  async function loadPurchases() {
    if (!user || (live && !sb)) { purchases = []; return; }
    if (live) {
      const { data, error } = await sb.from('purchases')
        .select('product_id, tier, order_id, created_at')
        .order('created_at', { ascending: false });
      purchases = error ? [] : data.map(r => ({ productId: r.product_id, tier: r.tier, orderId: r.order_id, at: r.created_at }));
    } else {
      purchases = LS.get(demoKey(), []);
    }
  }

  const KO = [
    [/invalid login credentials/i, '이메일이나 비밀번호가 맞지 않아요.'],
    [/already (been )?registered/i, '이미 가입한 이메일이에요. 로그인해 주세요.'],
    [/email not confirmed/i, '메일 인증을 먼저 끝내 주세요. 받은편지함을 확인해 보세요.'],
    [/password should be at least/i, '비밀번호는 8자 이상으로 정해 주세요.'],
    [/rate limit|too many/i, '요청이 많아요. 잠시 후 다시 시도해 주세요.'],
    [/provider is not enabled|unsupported provider/i, '카카오 로그인이 아직 설정되지 않았어요. SETUP.md를 확인하세요.'],
  ];
  const friendly = err => {
    const m = (err && err.message) || String(err);
    for (const [re, ko] of KO) if (re.test(m)) return ko;
    return '문제가 생겼어요: ' + m;
  };

  const ready = (async () => {
    if (live) {
      await loadScript(SUPABASE_JS);
      sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const { data } = await sb.auth.getSession();
      user = fromSb(data.session && data.session.user);
      sb.auth.onAuthStateChange((_evt, session) => {
        const next = fromSb(session && session.user);
        if ((next && next.id) === (user && user.id)) return;
        // supabase 문서 권장대로 콜백 밖에서 다른 요청을 보내요
        setTimeout(async () => { user = next; await loadPurchases(); emit(); }, 0);
      });
    } else {
      user = LS.get('pm.demo.user', null);
    }
    await loadPurchases();
  })().catch(e => { console.error(e); }).then(() => emit());

  async function setDemoUser(email, name) {
    const profiles = LS.get('pm.demo.profiles', {});
    const key = email.toLowerCase();
    const finalName = name || profiles[key] || email.split('@')[0];
    profiles[key] = finalName;
    LS.set('pm.demo.profiles', profiles);
    user = { id: 'demo-' + (await sha(key)), email, name: finalName };
    LS.set('pm.demo.user', user);
    await loadPurchases();
    emit();
  }

  async function signUp({ email, password, name }) {
    await ready;
    need();
    if (!live) { await setDemoUser(email, name); return {}; }
    const { data, error } = await sb.auth.signUp({
      email, password,
      options: { data: { name }, emailRedirectTo: location.origin + location.pathname },
    });
    if (error) throw new Error(friendly(error));
    if (!data.session) return { needsConfirm: true };
    user = fromSb(data.user);
    await loadPurchases();
    emit();
    return {};
  }

  async function signIn({ email, password }) {
    await ready;
    need();
    if (!live) { await setDemoUser(email); return {}; }
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendly(error));
    user = fromSb(data.user);
    await loadPurchases();
    emit();
    return {};
  }

  async function signInKakao() {
    await ready;
    need();
    if (!live) { await setDemoUser('kakao-demo@prommarket.test', '카카오 데모'); return { demo: true }; }
    const { error } = await sb.auth.signInWithOAuth({ provider: 'kakao', options: { redirectTo: location.href.split('#')[0] } });
    if (error) throw new Error(friendly(error));
    return { redirecting: true };
  }

  async function signOut() {
    await ready;
    if (live && sb) await sb.auth.signOut();
    else LS.del('pm.demo.user');
    user = null;
    purchases = [];
    emit();
  }

  // 직접 산 상품이거나, 산 패키지에 들어 있는 상품이면 보유한 것으로 봐요
  const owned = id => {
    const direct = purchases.find(p => p.productId === id);
    if (direct) return direct;
    const pack = purchases.find(p => byId[p.productId] && (byId[p.productId].bundle || []).includes(id));
    return pack ? { ...pack, productId: id, via: pack.productId } : null;
  };

  // 내 프롬프트 보관함용: 패키지는 안에 든 프롬프트로 풀어서 보여 줘요
  const ownedList = () => {
    const seen = new Set();
    const out = [];
    for (const x of purchases) {
      const p = byId[x.productId];
      if (!p) continue;
      const ids = p.bundle ? p.bundle : [p.id];
      for (const id of ids) {
        if (seen.has(id) || !byId[id]) continue;
        seen.add(id);
        out.push({ ...x, productId: id, via: p.bundle ? p.id : null });
      }
    }
    return out;
  };

  function newOrderId() {
    let rand;
    try { rand = [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join(''); }
    catch (e) { rand = Math.random().toString(16).slice(2, 14).padEnd(12, '0'); }
    return 'PM-' + Date.now().toString(36).toUpperCase() + '-' + rand; // 6~64자, 영문·숫자·- 만 사용
  }

  async function createOrder(productId, tier) {
    await ready;
    need();
    const p = byId[productId];
    if (!p) throw new Error('상품을 찾을 수 없어요.');
    if (p.free) throw new Error('무료 프롬프트라 결제 없이 바로 볼 수 있어요.');
    if (!user) throw new Error('로그인이 필요해요.');
    const t = hasTiers(p) && TIERS[tier] ? tier : 0;
    const amount = tierPrice(p, TIERS[t]);
    const order = {
      orderId: newOrderId(), productId, tier: t, amount,
      orderName: (hasTiers(p) ? `${p.title} (${TIERS[t].name})` : p.title).slice(0, 100),
      userId: user.id, createdAt: new Date().toISOString(),
    };
    if (live) {
      const { error } = await sb.from('orders').insert({ order_id: order.orderId, product_id: productId, tier: t, amount });
      if (error) throw new Error('주문을 만들지 못했어요: ' + error.message);
    }
    LS.set('pm.order.' + order.orderId, order);
    return order;
  }

  const getOrder = orderId => LS.get('pm.order.' + orderId, null);

  const CONFIRM_ERR = {
    UNAUTHORIZED: '로그인이 풀렸어요. 다시 로그인한 뒤 새로고침해 주세요.',
    ORDER_NOT_FOUND: '주문 정보를 찾을 수 없어요.',
    AMOUNT_MISMATCH: '결제 금액이 상품 가격과 달라서 승인하지 않았어요.',
    SERVER_NOT_CONFIGURED: '결제 승인 서버 설정이 끝나지 않았어요. (TOSS_SECRET_KEY)',
  };

  async function confirmPayment({ paymentKey, orderId, amount }) {
    await ready;
    need();
    const order = getOrder(orderId);
    if (!order) throw new Error('이 브라우저에서 만든 주문 정보를 찾을 수 없어요.');
    if (Number(amount) !== order.amount) throw new Error('결제 금액이 주문 금액과 달라서 승인하지 않았어요.');
    if (!user || user.id !== order.userId) throw new Error('주문한 계정으로 로그인한 뒤 다시 열어 주세요.');
    const prev = owned(order.productId);
    if (prev && prev.orderId === orderId) return { order, demo: !live };

    if (live) {
      const { data } = await sb.auth.getSession();
      const res = await fetch(cfg.supabaseUrl.replace(/\/$/, '') + '/functions/v1/confirm-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: cfg.supabaseAnonKey,
          Authorization: 'Bearer ' + (data.session ? data.session.access_token : ''),
        },
        body: JSON.stringify({ paymentKey, orderId, amount: Number(amount) }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok || !body.ok) throw new Error(CONFIRM_ERR[body.error] || body.message || '결제 승인에 실패했어요.');
      await loadPurchases();
      emit();
      return { order, demo: false };
    }

    const list = LS.get(demoKey(), []).filter(x => x.productId !== order.productId);
    list.unshift({ productId: order.productId, tier: order.tier, orderId, amount: order.amount, at: new Date().toISOString() });
    LS.set(demoKey(), list);
    await loadPurchases();
    emit();
    return { order, demo: true };
  }

  window.PMStore = {
    mode: live ? 'live' : 'demo',
    ready,
    get user() { return user; },
    get purchases() { return purchases; },
    owned, ownedList,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    signUp, signIn, signInKakao, signOut,
    createOrder, getOrder, confirmPayment,
    customerKey: () => (user ? user.id : 'ANONYMOUS'),
  };
})();
