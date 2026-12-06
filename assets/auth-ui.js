/* 회원가입·로그인 창과 헤더 계정 메뉴 (모든 페이지에서 사용) */
(function () {
  const { esc, svg, toast, SS } = window.PM;
  const store = window.PMStore;
  const KAKAO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 6l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.3 0 .7.1 1 .1 5 0 9-3.1 9-7S17 4 12 4z"/></svg>';

  let dlg = null;
  let tab = 'signup';
  let after = null;
  const $ = id => dlg.querySelector('#' + id);

  function build() {
    if (dlg) return;
    dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.id = 'auth';
    dlg.setAttribute('aria-labelledby', 'authTitle');
    dlg.innerHTML = `
      <div class="sheet-in">
        <div class="sheet-top">
          <h2 id="authTitle">프롬마켓 시작하기</h2>
          <button type="button" class="x" data-auth-close aria-label="닫기">${svg('close', 2)}</button>
        </div>
        <div class="sheet-body">
          <p class="auth-why" id="authWhy" hidden></p>
          <button type="button" class="kakao-btn" id="kakaoBtn">${KAKAO}카카오로 3초 만에 시작하기</button>
          <div class="or"><span>또는 이메일로</span></div>
          <div class="seg" role="group" aria-label="가입 또는 로그인">
            <button type="button" data-auth-tab="signup" aria-pressed="true">회원가입</button>
            <button type="button" data-auth-tab="signin" aria-pressed="false">로그인</button>
          </div>
          <form id="authForm" class="auth-form" novalidate>
            <div class="field" id="nameField">
              <label for="authName">이름</label>
              <input id="authName" autocomplete="name" placeholder="홍길동">
            </div>
            <div class="field">
              <label for="authEmail">이메일</label>
              <input id="authEmail" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com">
            </div>
            <div class="field">
              <label for="authPw">비밀번호</label>
              <input id="authPw" type="password" autocomplete="new-password" placeholder="8자 이상">
            </div>
            <label class="agree" id="agreeRow"><input type="checkbox" id="authAgree"><span>이용약관과 개인정보 처리방침에 동의해요</span></label>
            <p class="form-err" id="authMsg" role="alert" hidden></p>
            <button type="submit" class="btn btn-primary btn-lg" id="authSubmit">가입하고 시작하기</button>
          </form>
          <p class="mode-note" id="authDemo" hidden>지금은 데모 모드예요. 이름과 이메일만 이 브라우저에 저장되고 비밀번호는 저장하지 않아요.</p>
        </div>
      </div>`;
    document.body.appendChild(dlg);

    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (!store.user) SS.del('pm.intent'); });
    $('authForm').addEventListener('submit', onSubmit);
    $('kakaoBtn').addEventListener('click', onKakao);
    dlg.querySelector('[data-auth-close]').addEventListener('click', () => dlg.close());
    dlg.querySelectorAll('[data-auth-tab]').forEach(b => b.addEventListener('click', () => setTab(b.dataset.authTab)));
  }

  function setTab(t) {
    tab = t;
    const up = t === 'signup';
    dlg.querySelectorAll('[data-auth-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.authTab === t)));
    $('nameField').hidden = !up;
    $('agreeRow').hidden = !up;
    $('authPw').setAttribute('autocomplete', up ? 'new-password' : 'current-password');
    $('authSubmit').textContent = up ? '가입하고 시작하기' : '로그인';
    msg('', '');
  }

  function msg(kind, text) {
    const el = $('authMsg');
    el.hidden = !text;
    el.className = kind === 'info' ? 'form-info' : 'form-err';
    el.textContent = text;
  }

  function busy(on) {
    $('authSubmit').disabled = on;
    $('kakaoBtn').disabled = on;
  }

  function done(note) {
    const u = store.user;
    const fn = after;
    after = null;
    dlg.close();
    toast(note || `${u ? u.name : ''}님, 환영해요`);
    if (fn) fn();
  }

  async function onSubmit(e) {
    e.preventDefault();
    const name = $('authName').value.trim();
    const email = $('authEmail').value.trim();
    const pw = $('authPw').value;
    if (tab === 'signup' && !name) return msg('err', '이름을 입력해 주세요.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return msg('err', '이메일 주소를 확인해 주세요.');
    if (pw.length < 8) return msg('err', '비밀번호는 8자 이상으로 정해 주세요.');
    if (tab === 'signup' && !$('authAgree').checked) return msg('err', '약관에 동의해야 가입할 수 있어요.');
    busy(true);
    msg('', '');
    try {
      const r = tab === 'signup'
        ? await store.signUp({ email, password: pw, name })
        : await store.signIn({ email, password: pw });
      if (r && r.needsConfirm) {
        msg('info', `${email}로 인증 메일을 보냈어요. 메일의 링크를 누르면 가입이 끝나요.`);
        return;
      }
      done();
    } catch (err) {
      msg('err', err.message);
    } finally {
      busy(false);
    }
  }

  async function onKakao() {
    busy(true);
    msg('', '');
    try {
      const r = await store.signInKakao();
      if (r.redirecting) return; // 카카오 로그인 화면으로 이동해요
      done(r.demo ? '데모 모드라 카카오 대신 데모 계정으로 로그인했어요' : '');
    } catch (err) {
      msg('err', err.message);
    } finally {
      busy(false);
    }
  }

  function open(opts = {}) {
    build();
    after = opts.then || null;
    $('authWhy').hidden = !opts.reason;
    $('authWhy').textContent = opts.reason || '';
    $('authDemo').hidden = store.mode !== 'demo';
    setTab(opts.tab || 'signup');
    if (!dlg.open) dlg.showModal();
    $('kakaoBtn').focus();
  }

  /* 헤더 오른쪽 계정 영역 */
  function mountAccount(el) {
    const closeMenu = () => {
      const m = el.querySelector('.menu');
      if (m && !m.hidden) {
        m.hidden = true;
        const av = el.querySelector('.avatar-btn');
        if (av) av.setAttribute('aria-expanded', 'false');
      }
    };

    function render() {
      const u = store.user;
      if (!u) {
        el.innerHTML = `
          <button type="button" class="nav-link hide-m" data-auth="signin">로그인</button>
          <button type="button" class="btn btn-primary btn-sm" data-auth="signup">회원가입</button>`;
        return;
      }
      const n = store.ownedList().length;
      el.innerHTML = `
        <a class="nav-link hide-xs" href="./#library">내 프롬프트${n ? ` <b>${n}</b>` : ''}</a>
        <div class="acct-menu">
          <button type="button" class="avatar-btn" aria-haspopup="true" aria-expanded="false" aria-label="${esc(u.name)} 계정 메뉴">${esc(u.name.slice(0, 1))}</button>
          <div class="menu" hidden>
            <div class="menu-head">
              <b>${esc(u.name)}</b>
              <span>${esc(u.email)}</span>
              <em class="menu-mode ${store.mode}">${store.mode === 'live' ? '회원' : '데모 모드'}</em>
            </div>
            <a href="./#library">내 프롬프트${n ? ` (${n})` : ''}</a>
            <button type="button" data-signout>로그아웃</button>
          </div>
        </div>`;
    }

    el.addEventListener('click', async e => {
      const a = e.target.closest('[data-auth]');
      if (a) { open({ tab: a.dataset.auth }); return; }
      const av = e.target.closest('.avatar-btn');
      if (av) {
        const m = el.querySelector('.menu');
        m.hidden = !m.hidden;
        av.setAttribute('aria-expanded', String(!m.hidden));
        return;
      }
      if (e.target.closest('[data-signout]')) {
        closeMenu();
        await store.signOut();
        toast('로그아웃했어요');
        return;
      }
      if (e.target.closest('.menu a')) closeMenu();
    });
    document.addEventListener('click', e => { if (!el.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

    store.subscribe(render);
    render();
  }

  window.PMAuth = { open, mountAccount };
})();
