// «Փոխանցումներ» — կառավարման էջ (app.haywaypark.am/pay/), 12.12.2026
// Տվյալները՝ Supabase-ի pay_* ֆունկցիաներից (db\0065). մուտքը նույնն է, ինչ գլխավոր հավելվածում (նույն հասցե → նույն մուտքը)։
(function () {
  'use strict';
  const CFG = window.GARIK_CONFIG;
  const sb = window.supabase.createClient(CFG.url, CFG.anonKey, { auth: { persistSession: true, autoRefreshToken: true } });
  const app = document.getElementById('app');
  const PARK = 'taxi';
  const S = { tab: 'list', filter: 'all', home: null, list: [], drivers: null, more: true, busy: false };

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const amd = (n) => (n == null || n === '' ? '—' : Math.round(Number(n)).toLocaleString('ru-RU').replace(/ /g, ' ') + ' ֏');
  const pad = (n) => String(n).padStart(2, '0');
  function when(t) {
    if (!t) return '—';
    const d = new Date(t), now = new Date();
    const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    return d.toDateString() === now.toDateString() ? hm : pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + ' ' + hm;
  }
  function ago(t) {
    if (!t) return '—';
    const m = Math.round((Date.now() - new Date(t).getTime()) / 60000);
    return m < 1 ? 'հենց հիմա' : m < 60 ? m + ' րոպե առաջ' : when(t);
  }

  const STATUS = {
    would_pay: ['Կփոխանցեր', 'pos'], paid: ['Փոխանցված', 'pos'], insufficient: ['Անբավարար միջոցներ', 'warn'],
    below_min: ['Փոքր գումար', 'mute'], needs_approval: ['Սպասում է հաստատման', 'info'], blocked: ['Անջատված', 'mute'],
    over_limit: ['Սահմանից ավել', 'warn'], rejected: ['Մերժված', 'neg'], queued: ['Հերթում', 'info'],
    fleet_debiting: ['Հանվում է հաշվից', 'info'], fleet_debited: ['Հանված է հաշվից', 'info'], fleet_failed: ['Հաշվից չհանվեց', 'neg'],
    fleet_insufficient: ['Անբավարար միջոցներ', 'warn'], fleet_refunding: ['Վերադարձվում է', 'warn'], fleet_refunded: ['Վերադարձված', 'warn'],
    wallet_sending: ['Ուղարկվում է', 'info'], wallet_error: ['Դրամապանակի սխալ', 'neg'], wallet_insufficient: ['Պարկի Իդրամում գումար չկա', 'neg'],
  };
  const KIND = { auto: 'Պատվեր', manual: 'Ձեռքով', driver: 'Վարորդի հայտ' };
  const MATCH = { same: ['✓', 'Փրայմի հետ նույնն է'], diff: ['≠', 'Տարբեր է Փրայմից'], pending: ['…', 'Սպասում ենք Փրայմին'], 'n/a': ['', ''] };
  const pill = (st) => { const x = STATUS[st] || [st, 'mute']; return `<span class="pill ${x[1]}">${esc(x[0])}</span>`; };

  async function rpc(name, args) {
    const { data, error } = await sb.rpc(name, args || {});
    if (error) throw new Error(error.message);
    return data;
  }

  // ───────── Մուտք ─────────
  async function start() {
    const { data } = await sb.auth.getSession();
    if (!data.session) return needLogin();
    try { await load(true); } catch (e) {
      if (/no access/.test(e.message)) return noAccess();
      app.innerHTML = `<div class="wrap"><div class="empty">Չբացվեց՝ ${esc(e.message)}</div></div>`;
      return;
    }
    setInterval(() => { if (!document.hidden && !document.querySelector('.sheet-bg')) load(false).catch(() => {}); }, 30000);
  }
  function needLogin() {
    app.innerHTML = `<div class="wrap"><div class="top"><h1>Փոխանցումներ</h1></div>
      <div class="note">Նախ մտիր HayWay հավելված, հետո բացիր այս էջը։</div>
      <a class="btn wide" style="display:block;text-align:center;text-decoration:none" href="../">Բացել հավելվածը</a></div>`;
  }
  function noAccess() {
    app.innerHTML = `<div class="wrap"><div class="top"><a class="back" href="../">‹</a><h1>Փոխանցումներ</h1></div>
      <div class="empty">Այս էջը միայն սեփականատիրոջ համար է։</div></div>`;
  }

  async function load(full) {
    const [home, list] = await Promise.all([rpc('pay_home', { p_park: PARK }), rpc('pay_list', { p_park: PARK, p_filter: S.filter, p_limit: 60 })]);
    S.home = home; S.list = list || []; S.more = S.list.length >= 60;
    if (S.tab === 'drivers' || full) S.drivers = await rpc('pay_drivers_list', { p_park: PARK });
    render();
  }

  // ───────── Էջը ─────────
  function render() {
    const h = S.home || {}, t = h.today || {}, s = h.settings || {}, all = h.all || {};
    const mode = s.mode || 'off';
    const chip = mode === 'live' ? '<span class="chip live">Աշխատում է</span>' : mode === 'shadow' ? '<span class="chip shadow">Փորձնական</span>' : '<span class="chip off">Անջատված</span>';
    const sameAll = Number(all.same || 0), diffAll = Number(all.diff || 0);
    const pct = sameAll + diffAll ? Math.round(100 * sameAll / (sameAll + diffAll)) : null;
    const scroll = window.scrollY;
    app.innerHTML = `<div class="wrap">
      <div class="top"><a class="back" href="../" aria-label="Հետ">‹</a><h1>Փոխանցումներ</h1>${chip}</div>
      ${mode === 'shadow' ? `<div class="note">Գումար չի շարժվում։ Համակարգը որոշում է ու համեմատում Փրայմի հետ՝ ${Number(h.pilots || 0)} վարորդի վրա։</div>` : ''}
      <div class="stats">
        <div class="stat"><div class="l">Մենք՝ այսօր</div><div class="v">${Number(t.would_n || 0) + Number(t.paid_n || 0)}</div><div class="s">${amd(Number(t.would_sum || 0) + Number(t.paid_sum || 0))}</div></div>
        <div class="stat"><div class="l">Փրայմը՝ այսօր</div><div class="v">${Number(t.prime_n || 0)}</div><div class="s">${amd(t.prime_sum || 0)}</div></div>
        <div class="stat"><div class="l">Համընկնում</div><div class="v ${pct == null ? '' : pct >= 95 ? 'pos' : 'warn'}">${pct == null ? '—' : pct + '%'}</div><div class="s">${diffAll ? diffAll + ' տարբեր' : sameAll ? 'տարբեր չկա' : 'սպասում ենք'}</div></div>
      </div>
      <div class="seg">
        <button data-tab="list" class="${S.tab === 'list' ? 'on' : ''}">Ցուցակ</button>
        <button data-tab="drivers" class="${S.tab === 'drivers' ? 'on' : ''}">Վարորդներ</button>
        <button data-tab="settings" class="${S.tab === 'settings' ? 'on' : ''}">Կարգավորում</button>
      </div>
      <div id="body">${S.tab === 'list' ? listView() : S.tab === 'drivers' ? driversView() : settingsView(s)}</div>
      ${engineLine(h.engine)}
    </div>`;
    window.scrollTo(0, scroll);
    bind();
  }

  function engineLine(e) {
    if (!e) return '<div class="foot">Շարժիչը դեռ չի աշխատել</div>';
    const bad = e.ok === false;
    return `<div class="foot">${bad ? `<span class="bad">Շարժիչի սխալ ${esc(ago(e.error_at))}՝ ${esc(String(e.error || '').slice(0, 140))}</span>` : `Շարժիչը ստուգեց ${esc(ago(e.updated_at || e.at))}`}</div>`;
  }

  function listView() {
    const F = [['all', 'Բոլորը'], ['diff', 'Տարբեր Փրայմից'], ['stopped', 'Կանգնած'], ['approve', 'Հաստատում'], ['manual', 'Ձեռքով']];
    const rows = S.list.map((p) => {
      const m = MATCH[p.match] || MATCH['n/a'];
      return `<div class="row" data-id="${p.id}">
        <div class="mk ${p.match === 'n/a' ? 'na' : esc(p.match)}" title="${esc(m[1])}">${m[0]}</div>
        <div class="main"><div class="nm">${esc(p.name)}</div><div class="sub">${pill(p.status)} ${esc(when(p.order_ended_at || p.created_at))} · ${esc(KIND[p.kind] || p.kind)}</div></div>
        <div class="end"><div class="amt">${amd(p.amount)}</div></div></div>`;
    }).join('');
    return `<div class="filters">${F.map(([k, l]) => `<button data-f="${k}" class="${S.filter === k ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="bar"><button class="btn ghost" data-act="manual">+ Ձեռքով փոխանցում</button></div>
      <div class="list">${rows || '<div class="empty">Դեռ փոխանցում չկա։ Շարժիչը նայում է 2 րոպեն մեկ։</div>'}
      ${S.more && rows ? '<button class="more" data-act="more">Ավելին</button>' : ''}</div>`;
  }

  function driversView() {
    if (!S.drivers) return '<div class="loading"><span class="spin"></span></div>';
    const rows = S.drivers.map((d) => `<div class="row" data-drv="${esc(d.driver_id)}">
        <div class="main"><div class="nm">${esc(d.name)}</div>
        <div class="sub">Հաշվեկշիռ ${amd(d.balance)} · ${Number(d.n || 0)} որոշում${Number(d.diff || 0) ? ' · ' + d.diff + ' տարբեր' : ''}${d.floor != null ? ' · սահմանաչափ ' + amd(d.floor) : ''}</div></div>
        <label class="sw" title="Ավտոմատ փոխանցում"><input type="checkbox" data-auto="${esc(d.driver_id)}" ${d.auto ? 'checked' : ''}><span></span></label></div>`).join('');
    return `<div class="h2">ՓՈՐՁԻ ՎԱՐՈՐԴՆԵՐԸ · ${S.drivers.filter((d) => d.pilot).length}</div>
      <div class="list">${rows || '<div class="empty">Վարորդ չկա</div>'}</div>
      <div class="h2">ԱՎԵԼԱՑՆԵԼ ՎԱՐՈՐԴ</div>
      <input class="inp" id="q" placeholder="Անուն կամ հեռախոս" autocomplete="off">
      <div class="list res" id="res" style="display:none"></div>`;
  }

  function settingsView(s) {
    const n = (k, lb, sm) => `<div class="fld"><div class="lb"><b>${lb}</b><small>${sm}</small></div><input class="num" type="number" inputmode="numeric" min="0" step="1" data-k="${k}" value="${esc(Math.round(Number(s[k] || 0)))}"></div>`;
    return `<div class="form">
        <div class="fld"><div class="lb"><b>Ավտոմատ փոխանցումներ</b><small>Քարտով պատվերից հետո</small></div><label class="sw"><input type="checkbox" data-k="auto_enabled" ${s.auto_enabled ? 'checked' : ''}><span></span></label></div>
        <div class="fld"><div class="lb"><b>Համակարգը միացված է</b><small>Անջատելիս շարժիչը կանգնում է</small></div><label class="sw"><input type="checkbox" data-k="mode_on" ${s.mode !== 'off' ? 'checked' : ''}><span></span></label></div>
        ${n('default_floor', 'Հաշվեկշռի սահմանաչափ', 'Այսքանը միշտ մնում է վարորդի հաշվին')}
        ${n('auto_max', 'Ավտոմատի առավելագույնը', 'Ավելին՝ միայն քո հաստատումով')}
        ${n('driver_daily_max', 'Մեկ վարորդին՝ օրական', 'Ավելին՝ կանգնում է')}
        ${n('park_daily_max', 'Ամբողջ պարկին՝ օրական', 'Ավելին՝ ամեն ինչ կանգնում է')}
        ${n('min_payout', 'Նվազագույն գումար', 'Սրանից փոքրը չի ուղարկվում')}
      </div>
      <div class="bar"><button class="btn wide" data-act="save">Պահպանել</button></div>
      <div class="msg" id="smsg"></div>
      <div class="note" style="background:var(--fill);color:var(--text2)">Իրական գումարով աշխատելու համար պետք է Իդրամի միացումը։ Մինչ այդ՝ միայն փորձնական։</div>`;
  }

  // ───────── Գործողություններ ─────────
  function bind() {
    app.querySelectorAll('[data-tab]').forEach((b) => b.onclick = async () => {
      S.tab = b.dataset.tab; render();
      if (S.tab === 'drivers') { S.drivers = await rpc('pay_drivers_list', { p_park: PARK }).catch(() => []); render(); }
    });
    app.querySelectorAll('[data-f]').forEach((b) => b.onclick = async () => {
      S.filter = b.dataset.f; S.list = await rpc('pay_list', { p_park: PARK, p_filter: S.filter, p_limit: 60 }); S.more = S.list.length >= 60; render();
    });
    app.querySelectorAll('.row[data-id]').forEach((r) => r.onclick = () => openPayout(Number(r.dataset.id)));
    const more = app.querySelector('[data-act="more"]');
    if (more) more.onclick = async () => {
      more.disabled = true;
      const last = S.list[S.list.length - 1];
      const next = await rpc('pay_list', { p_park: PARK, p_filter: S.filter, p_limit: 60, p_before: last.id });
      S.list = S.list.concat(next); S.more = next.length >= 60; render();
    };
    const man = app.querySelector('[data-act="manual"]');
    if (man) man.onclick = openManual;
    app.querySelectorAll('[data-auto]').forEach((c) => c.onchange = async (e) => {
      e.stopPropagation(); c.disabled = true;
      try { S.drivers = await rpc('pay_driver_save', { p_park: PARK, p_driver_id: c.dataset.auto, p: { auto: c.checked } }); }
      catch (err) { alert('Չստացվեց՝ ' + err.message); c.checked = !c.checked; }
      c.disabled = false;
    });
    app.querySelectorAll('.sw').forEach((l) => l.onclick = (e) => e.stopPropagation());
    app.querySelectorAll('.row[data-drv]').forEach((r) => r.onclick = () => openDriver(r.dataset.drv));
    const q = app.querySelector('#q');
    if (q) {
      let tm;
      q.oninput = () => { clearTimeout(tm); tm = setTimeout(() => search(q.value, app.querySelector('#res'), addDriver), 300); };
    }
    const save = app.querySelector('[data-act="save"]');
    if (save) save.onclick = saveSettings;
  }

  async function search(v, box, onPick) {
    if (v.trim().length < 2) { box.style.display = 'none'; return; }
    const r = await rpc('pay_driver_search', { p_q: v.trim() }).catch(() => []);
    box.style.display = '';
    box.innerHTML = r.length ? r.map((d) => `<div class="row" data-pick="${esc(d.driver_id)}"><div class="main"><div class="nm">${esc(d.name)}</div>
      <div class="sub">Հաշվեկշիռ ${amd(d.balance)} · վերջին պատվեր ${esc(when(d.last_order_at))}</div></div>
      <div class="end">${d.added ? '<span class="pill pos">Կա</span>' : '<span class="pill info">Ընտրել</span>'}</div></div>`).join('') : '<div class="empty">Չգտնվեց</div>';
    box.querySelectorAll('[data-pick]').forEach((x) => x.onclick = () => onPick(x.dataset.pick, r.find((d) => d.driver_id === x.dataset.pick)));
  }

  async function addDriver(id, d) {
    if (d && d.added) return;
    if (!confirm(`Ավելացնե՞լ ${d ? d.name : ''}-ին փորձին`)) return;
    try { S.drivers = await rpc('pay_driver_save', { p_park: PARK, p_driver_id: id, p: { pilot: true, auto: true } }); await load(false); }
    catch (e) { alert('Չստացվեց՝ ' + e.message); }
  }

  async function saveSettings() {
    const msg = app.querySelector('#smsg'), p = {};
    app.querySelectorAll('.num[data-k]').forEach((i) => { p[i.dataset.k] = i.value === '' ? null : Number(i.value); });
    for (const k in p) if (p[k] == null || isNaN(p[k]) || p[k] < 0) { msg.textContent = 'Լրացրու բոլոր թվերը'; return; }
    p.auto_enabled = app.querySelector('[data-k="auto_enabled"]').checked;
    p.mode = app.querySelector('[data-k="mode_on"]').checked ? 'shadow' : 'off';
    msg.textContent = 'Պահպանվում է…';
    try { S.home = await rpc('pay_settings_save', { p_park: PARK, p }); render(); app.querySelector('#smsg').textContent = 'Պահպանված է ✓'; }
    catch (e) { msg.textContent = 'Չստացվեց՝ ' + e.message; }
  }

  // ───────── Պատուհաններ ─────────
  function sheet(html) {
    const bg = document.createElement('div');
    bg.className = 'sheet-bg';
    bg.innerHTML = `<div class="sheet" role="dialog"><div class="grab"></div>${html}</div>`;
    bg.onclick = (e) => { if (e.target === bg) close(); };
    const close = () => { bg.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(bg);
    return { el: bg, close };
  }

  async function openPayout(id) {
    const w = sheet('<div class="loading" style="min-height:160px"><span class="spin"></span></div>');
    let p;
    try { p = await rpc('pay_payout', { p_id: id }); } catch (e) { w.el.querySelector('.sheet').innerHTML = `<div class="empty">${esc(e.message)}</div>`; return; }
    const pr = p.prime || null;
    const primeTxt = p.kind !== 'auto' ? '—' : !pr ? 'Սպասում ենք' : pr.paid ? `Փոխանցեց ${amd(pr.amount)}, ${Math.round((pr.after_s || 0) / 60)} րոպեից` : 'Չփոխանցեց';
    const m = MATCH[p.match] || MATCH['n/a'];
    w.el.querySelector('.sheet').innerHTML = `<div class="grab"></div>
      <h3>${esc(p.name)}</h3><div class="sub" style="color:var(--text3)">${esc(KIND[p.kind] || p.kind)} · ${esc(when(p.order_ended_at || p.created_at))}</div>
      <div class="big">${amd(p.amount)}</div>${pill(p.status)}${p.shadow ? ' <span class="pill mute">Փորձնական</span>' : ''}
      <div style="margin:12px 0 6px;color:var(--text2)">${esc(p.reason || '')}</div>
      <div class="kv"><span>Հաշվեկշիռը այդ պահին</span><span>${p.balance_before == null ? '—' : '≈ ' + amd(p.balance_before)}</span></div>
      <div class="kv"><span>Սահմանաչափ</span><span>${amd(p.floor_used)}</span></div>
      <div class="kv"><span>Փրայմը</span><span>${esc(primeTxt)}</span></div>
      ${m[1] ? `<div class="kv"><span>Համեմատություն</span><span>${esc(m[1])}</span></div>` : ''}
      ${p.note ? `<div class="kv"><span>Նշում</span><span>${esc(p.note)}</span></div>` : ''}
      <div class="h2">ՔԱՅԼԵՐ</div>
      <div class="tl">${(p.events || []).map((e) => `<div class="e"><i class="${e.ok === true ? 'ok' : e.ok === false ? 'bad' : ''}"></i><div>${esc(e.message)}<small>${esc(when(e.at))}</small></div></div>`).join('') || '<div class="empty">—</div>'}</div>
      ${p.status === 'needs_approval' ? '<div class="bar"><button class="btn" data-ok="1">Հաստատել</button><button class="btn neg" data-ok="0">Մերժել</button></div>' : ''}
      <div class="bar"><button class="btn ghost wide" data-close>Փակել</button></div>`;
    w.el.querySelector('[data-close]').onclick = w.close;
    w.el.querySelectorAll('[data-ok]').forEach((b) => b.onclick = async () => {
      b.disabled = true;
      try { await rpc('pay_decide', { p_id: id, p_approve: b.dataset.ok === '1' }); w.close(); await load(false); }
      catch (e) { alert('Չստացվեց՝ ' + e.message); b.disabled = false; }
    });
  }

  function openManual() {
    let picked = null;
    const w = sheet(`<h3>Ձեռքով փոխանցում</h3>
      <div style="color:var(--text3);margin:4px 0 12px">Փորձնական. գումար չի շարժվի, համակարգը միայն կստուգի</div>
      <input class="inp" id="mq" placeholder="Վարորդ՝ անուն կամ հեռախոս" autocomplete="off">
      <div class="list res" id="mres" style="display:none"></div>
      <div id="mpick" style="margin:10px 2px;color:var(--text2)"></div>
      <input class="inp" id="mamt" type="number" inputmode="numeric" min="1" step="1" placeholder="Գումար, ֏" style="margin-top:6px">
      <input class="inp" id="mnote" placeholder="Նշում (ըստ ցանկության)" style="margin-top:10px">
      <div class="msg" id="mmsg"></div>
      <div class="bar"><button class="btn wide" id="mgo">Ստուգել</button></div>
      <div class="bar"><button class="btn ghost wide" data-close>Փակել</button></div>`);
    const el = w.el;
    el.querySelector('[data-close]').onclick = w.close;
    let tm;
    el.querySelector('#mq').oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => search(e.target.value, el.querySelector('#mres'), (id, d) => {
      picked = id; el.querySelector('#mres').style.display = 'none';
      el.querySelector('#mpick').innerHTML = `Ընտրված՝ <b>${esc(d ? d.name : id)}</b> · հաշվեկշիռ ${amd(d && d.balance)}`;
    }), 300); };
    el.querySelector('#mgo').onclick = async () => {
      const msg = el.querySelector('#mmsg'), amt = Number(el.querySelector('#mamt').value);
      if (!picked) { msg.textContent = 'Ընտրիր վարորդին'; return; }
      if (!amt || amt <= 0 || amt !== Math.round(amt)) { msg.textContent = 'Գրիր ամբողջ գումար'; return; }
      const b = el.querySelector('#mgo'); b.disabled = true; msg.textContent = 'Ստեղծվում է…';
      try {
        const p = await rpc('pay_manual', { p_park: PARK, p_driver_id: picked, p_amount: amt, p_note: el.querySelector('#mnote').value });
        msg.textContent = 'Ստեղծված է։ Շարժիչը կստուգի 2 րոպեում։';
        setTimeout(async () => { w.close(); S.filter = 'manual'; await load(false); openPayout(p.id); }, 900);
      } catch (e) { msg.textContent = 'Չստացվեց՝ ' + e.message; b.disabled = false; }
    };
  }

  function openDriver(id) {
    const d = (S.drivers || []).find((x) => x.driver_id === id);
    if (!d) return;
    const w = sheet(`<h3>${esc(d.name)}</h3>
      <div class="kv"><span>Հաշվեկշիռ</span><span>${amd(d.balance)}</span></div>
      <div class="kv"><span>Վերջին պատվեր</span><span>${esc(when(d.last_order_at))}</span></div>
      <div class="kv"><span>Որոշումներ</span><span>${Number(d.n || 0)}${Number(d.diff || 0) ? ' · ' + d.diff + ' տարբեր' : ''}</span></div>
      <div class="form" style="margin-top:12px">
        <div class="fld"><div class="lb"><b>Ավտոմատ փոխանցում</b></div><label class="sw"><input type="checkbox" id="dauto" ${d.auto ? 'checked' : ''}><span></span></label></div>
        <div class="fld"><div class="lb"><b>Սահմանաչափ</b><small>Դատարկ՝ ընդհանուրը (${amd(S.home && S.home.settings && S.home.settings.default_floor)})</small></div><input class="num" id="dfloor" type="number" inputmode="numeric" min="0" step="1" value="${d.floor == null ? '' : esc(Math.round(d.floor))}"></div>
        <div class="fld"><div class="lb"><b>Իդրամ</b><small>Իրական փոխանցման համար</small></div><input class="num" id="dwal" inputmode="numeric" value="${esc(d.wallet_account || '')}" style="width:140px"></div>
        <div class="fld"><div class="lb"><b>Փորձում է</b></div><label class="sw"><input type="checkbox" id="dpilot" ${d.pilot ? 'checked' : ''}><span></span></label></div>
      </div>
      <div class="msg" id="dmsg"></div>
      <div class="bar"><button class="btn wide" id="dsave">Պահպանել</button></div>
      <div class="bar"><button class="btn ghost wide" data-close>Փակել</button></div>`);
    const el = w.el;
    el.querySelector('[data-close]').onclick = w.close;
    el.querySelector('#dsave').onclick = async () => {
      const msg = el.querySelector('#dmsg');
      const fl = el.querySelector('#dfloor').value.trim(), wal = el.querySelector('#dwal').value.trim();
      if (fl !== '' && (isNaN(Number(fl)) || Number(fl) < 0)) { msg.textContent = 'Սահմանաչափը սխալ է'; return; }
      if (wal !== '' && !/^\d{6,12}$/.test(wal)) { msg.textContent = 'Իդրամի համարը՝ միայն թվեր'; return; }
      msg.textContent = 'Պահպանվում է…';
      try {
        S.drivers = await rpc('pay_driver_save', { p_park: PARK, p_driver_id: id, p: { auto: el.querySelector('#dauto').checked, pilot: el.querySelector('#dpilot').checked, floor: fl, wallet_account: wal } });
        w.close(); render();
      } catch (e) { msg.textContent = 'Չստացվեց՝ ' + e.message; }
    };
  }

  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') needLogin(); });
  start();
})();
