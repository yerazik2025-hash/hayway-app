// «Ֆիլտրեր» — Fleet-ի ֆիլտրերը հավելվածում (2026-12-29, db\0069, սեփականատեր. «ցանկացած պահի կարողանամ ֆիլտր անեմ ու տեսնեմ. ով է գծում,
// ով է գծում ու պատվեր չունի, ով է առաջին անգամ գծում …»)։ Նույն կոդը երկու հավելվածում՝ տիրոջ (#/filter/<taxi|dlv>, app.js) և աշխատակցի (people.js)։
// Բոլոր մարդիկ գալիս են մեկ անգամից (people_filter_data), ֆիլտրումը՝ այստեղ. յուրաքանչյուր ընտրանքի կողքի թիվը հաշվում է մյուս միացված ֆիլտրերով։
// «Հիմա»-ն՝ fleet-live ֆունկցիան. բացելիս, կոճակով և ամեն րոպե, քանի էկրանը բաց է։
window.HWFilter = (function () {
  const YV = 4 * 3600e3, DAY = 864e5;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const yv = (at) => new Date(new Date(at).getTime() + YV);
  const dk = (at) => yv(at).toISOString().slice(0, 10);
  const today = () => dk(Date.now());
  const hm = (at) => { const d = yv(at); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
  const dL = (k) => k.slice(8, 10) + '.' + k.slice(5, 7) + '.' + k.slice(0, 4);
  const dayL = (at) => { const k = dk(at); return k === today() ? 'այսօր ' + hm(at) : k === dk(Date.now() - DAY) ? 'երեկ ' + hm(at) : dL(k); };
  const num = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/\s/g, ' ');
  const sv = (b, w = 20) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  const IC = {
    plus: sv('<path d="M12 5v14M5 12h14"/>', 18), x: sv('<path d="m7 7 10 10M17 7 7 17"/>', 16), back: sv('<path d="m15 5-7 7 7 7"/>', 22), chev: sv('<path d="m9 6 6 6-6 6"/>', 18),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 18), re: sv('<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 5v6h-6"/>', 18), find: sv('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>', 18),
    call: sv('<path d="M5 4h3.5l1.6 4-2.1 1.3a11 11 0 0 0 5.7 5.7l1.3-2.1 4 1.6V18a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', 20),
  };

  // ── Fleet-ի արժեքները՝ հայերեն ──
  const line = (c) => (c === 'free' ? 'free' : c === 'busy' ? 'busy' : /^in_order|driving|transporting|waiting/.test(c || '') ? 'order' : 'off');
  const LINE = { free: 'Ազատ', order: 'Պատվերի վրա', busy: 'Զբաղված', off: 'Գծից դուրս' };
  const STEP = { created_driver_profile: 'Գրանցվել է', first_login: 'Մտել է Yandex Pro', photocheck: 'Ֆոտովերահսկումն անցել է', first_order: 'Առաջին պատվերն արել է',
    between_1_and_10: '1–10 պատվեր', between_11_and_50: '11–50 պատվեր', between_51_and_100: '51–100 պատվեր', more_100: '100-ից շատ պատվեր' };
  const PROF = { 'taxi/driver': 'Տաքսու վարորդ', 'cargo/courier/on-foot': 'Ոտքով առաքիչ', 'cargo/courier/on-car': 'Առաքիչ մեքենայով', 'cargo/courier/on-motorcycle': 'Առաքիչ մոտոյով', 'cargo/courier/on-truck': 'Բեռնատարի վարորդ' };
  const CAT = { business: 'Business', cargo: 'Բեռնատար', comfort: 'Կոմֆորտ', comfort_plus: 'Կոմֆորտ+', courier: 'Առաքիչ', econom: 'Էկոնոմ', express: 'Առաքում', intercity: 'Միջքաղաքային', lowcost_tariff: 'Բազային',
    maybach: 'Élite', minivan: 'Մինիվեն', personal_driver: 'Անձնական վարորդ', premium_van: 'Մինիվեն Պրեմիում', standart: 'Էլեկտրո', start: 'Ստարտ', ultimate: 'Premier', vip: 'VIP' };
  const SRC = { 'Органический трафик': 'Ինքն է եկել', 'Социальные сети': 'Սոց. ցանցեր', 'Канал не указан': 'Նշված չէ' };
  const CITY = { 'Ереван': 'Երևան', 'Гюмри': 'Գյումրի', 'Ванадзор': 'Վանաձոր', 'Котайкская область': 'Կոտայք', 'Араратская область': 'Արարատ', 'Армавирская область': 'Արմավիր', 'Гехаркуникская область': 'Գեղարքունիք',
    'Регионы Армении': 'Հայաստանի մարզեր', 'Апаран': 'Ապարան', 'Санкт-Петербург': 'Սանկտ Պետերբուրգ', 'Лорийская область': 'Լոռի', 'Ширакская область': 'Շիրակ', 'Тавушская область': 'Տավուշ', 'Сюникская область': 'Սյունիք', 'Арагацотнская область': 'Արագածոտն' };
  const NO = '—';   // արժեք չկա
  // k՝ դաշտը, l՝ անունը, get՝ արժեք(ներ)ը, map՝ հայերենը, ord՝ հերթը, date՝ ամսաթվի ֆիլտր
  const F = [
    { k: 'line', l: 'Վիճակը գծում', get: (r) => line(r.cur), map: LINE, ord: ['free', 'order', 'busy', 'off'] },
    { k: 'g', l: 'Խումբ', get: (r) => r.g, map: { new: 'Նոր', active: 'Ակտիվ', churn: 'Отток', archive: 'Արխիվ' }, ord: ['new', 'active', 'churn', 'archive'] },
    { k: 'src', l: 'Աղբյուր', get: (r) => (r.src === 'Канал не указан' ? null : r.src), map: SRC },
    { k: 'st', l: 'Փուլ', get: (r) => r.st, map: STEP, ord: Object.keys(STEP) },
    { k: 'pf', l: 'Մասնագիտություն', get: (r) => r.pf, map: PROF },
    { k: 'v', l: 'Տրանսպորտի տեսակ', get: (r) => r.v, map: { car: 'Մեքենա', bike: 'Մոտոցիկլ' } },
    { k: 'ow', l: 'Մեքենա', get: (r) => r.ow, map: { park: 'Պարկինը', other: 'Սեփական', none: 'Առանց մեքենայի' }, ord: ['other', 'park', 'none'] },
    { k: 'tb', l: 'Ջերմապայուսակ', get: (r) => (r.tb == null ? null : r.tb ? 'y' : 'n'), map: { y: 'Ունի', n: 'Չունի' }, ord: ['y', 'n'] },
    { k: 'ca', l: 'Տարիֆներ', get: (r) => r.ca, map: CAT, ord: Object.keys(CAT) },
    { k: 'ws', l: 'Կարգավիճակ', get: (r) => r.ws, map: { working: 'Աշխատում է', not_working: 'Չի աշխատում', fired: 'Ազատված' }, ord: ['working', 'not_working', 'fired'] },
    { k: 'rule', l: 'Աշխատանքի պայման', get: (r) => r.rule },
    { k: 'bal', l: 'Բալանս', get: (r) => (r.b == null ? null : r.b < 0 ? 'neg' : r.bl ? 'bl' : 'ok'), map: { neg: 'Մինուս', bl: 'Սահմանից ցածր', ok: 'Բավարար' }, ord: ['neg', 'bl', 'ok'] },
    { k: 'resp', l: 'Պատասխանատու', get: (r) => r.resp },
    { k: 'ci', l: 'Քաղաքացիություն', get: (r) => r.ci, map: { rus: 'Ռուսաստան', eeu: 'ԵԱՏՄ (նաև Հայաստան)', other: 'Այլ երկրներ' }, ord: ['eeu', 'rus', 'other'] },
    { k: 'city', l: 'Քաղաք', get: (r) => r.city, map: CITY },
    { k: 'nx', l: 'Հաջորդ զանգը', date: 1, fut: 1 },
    { k: 'reg', l: 'Ավելացման օրը', date: 1 },
    { k: 'hire', l: 'Ընդունման օրը', date: 1 },
    { k: 'f1', l: 'Առաջին անգամ գծում', date: 1 },
    { k: 'fo', l: 'Առաջին պատվերի օրը', date: 1 },
    { k: 'lo', l: 'Վերջին պատվերի օրը', date: 1 },
  ];
  const FK = Object.fromEntries(F.map((f) => [f.k, f]));
  const label = (f, v) => (v === NO ? 'Նշված չէ' : (f.map && f.map[v]) || v);
  const DP = [['d0', 'Այսօր'], ['d1', 'Երեկ'], ['w7', 'Վերջին 7 օր'], ['w14', 'Վերջին 14 օր'], ['w30', 'Վերջին 30 օր'], ['o3', '3 օրից ավելի առաջ'], ['o7', '7 օրից ավելի առաջ'], ['o30', '30 օրից ավելի առաջ'], ['none', 'Չկա']];
  const DPF = [['late', 'Ուշացած'], ['d0', 'Այսօր'], ['t1', 'Վաղը'], ['n7', 'Առաջիկա 7 օրը'], ['none', 'Պլան չկա']];
  const back = (n) => dk(Date.now() - n * DAY);
  function dateOk(at, v) {
    if (v === 'none') return !at;
    if (!at) return false;
    const k = dk(at);
    if (v[0] === 'r') { const [, a, b] = v.split(':'); return (!a || k >= a) && (!b || k <= b); }
    if (v === 'd0') return k === today(); if (v === 'd1') return k === back(1); if (v === 't1') return k === back(-1);
    if (v === 'late') return k < today(); if (v === 'n7') return k >= today() && k <= back(-6);
    const n = +v.slice(1);
    return v[0] === 'w' ? k > back(n) && k <= today() : k < back(n);
  }
  const dateLabel = (f, v) => { if (v[0] === 'r') { const [, a, b] = v.split(':'); return (a ? dL(a) : '…') + ' – ' + (b ? dL(b) : '…'); } const x = (f.fut ? DPF : DP).find((p) => p[0] === v); return x ? x[1] : v; };
  function match(f, r, vals) {
    if (f.date) return vals.some((v) => dateOk(r[f.k], v));
    const g = f.get(r), a = Array.isArray(g) ? (g.length ? g : [NO]) : [g == null || g === '' ? NO : g];
    return a.some((x) => vals.includes(String(x)));
  }

  // ── պատրաստի հարցերը (վերևի 6 կոճակը) ──
  const on = (r) => line(r.cur) !== 'off';
  const PRE = [
    ['on', 'Գծում են', on, 'g'],
    ['free', 'Ազատ, պատվեր չունեն', (r) => line(r.cur) === 'free', 'g'],
    ['first', 'Գծում են, դեռ 0 պատվեր', (r) => on(r) && !r.o, 'b'],
    ['order', 'Պատվերի վրա', (r) => line(r.cur) === 'order', 'y'],
    ['busy', 'Զբաղված, չեն ընդունում', (r) => line(r.cur) === 'busy', 'r'],
    ['off', 'Գծից դուրս', (r) => !on(r), 'n'],
  ];
  const SORT = [['lo', 'Վերջին պատվերով'], ['cat', 'Վիճակի տևողությամբ'], ['o', 'Շատ պատվերով'], ['reg', 'Նորերը սկզբում'], ['b', 'Բալանսով'], ['n', 'Անունով']];

  let O = null, S = null, timer = 0, busy = false;
  const D = {};   // պարկի տվյալները (մինչև էջը փակվի)
  const KEY = 'hw_ff:';
  const save = () => { try { sessionStorage.setItem(KEY + S.park, JSON.stringify({ pre: S.pre, f: S.f, sort: S.sort })); } catch (e) {} };
  const alive = () => O && O.el && O.el.isConnected && O.el.querySelector('.ff-list');

  // skip՝ դաշտը, որի սեփական ընտրանքները հաշվում ենք առանց իրեն
  function rowsFor(skip) {
    const d = D[S.park]; if (!d) return [];
    const pre = S.pre && skip !== 'pre' ? PRE.find((p) => p[0] === S.pre)[2] : null;
    const act = Object.keys(S.f).filter((k) => k !== skip && S.f[k].length).map((k) => [FK[k], S.f[k]]);
    const q = S.q.toLowerCase(), qd = S.q.replace(/\D/g, '');
    const arch = (S.f.g || []).includes('archive') || (S.f.ws || []).some((v) => v !== 'working') || skip === 'g' || skip === 'ws';   // Fleet-ի պես՝ արխիվը միայն ընտրելիս
    return d.rows.filter((r) => (arch || r.g !== 'archive') && (!pre || pre(r)) && act.every(([f, v]) => match(f, r, v))
      && (!q || (r.n || '').toLowerCase().includes(q) || (qd.length >= 3 && (r.ph || '').replace(/\D/g, '').includes(qd))));
  }
  function sorted(rows) {
    const t = (x) => (x ? new Date(x).getTime() : 0), s = S.sort;
    const c = s === 'n' ? (a, b) => (a.n || '').localeCompare(b.n || '') : s === 'o' ? (a, b) => (b.o || 0) - (a.o || 0) : s === 'b' ? (a, b) => (a.b ?? 1e9) - (b.b ?? 1e9)
      : s === 'cat' ? (a, b) => (t(a.cat) || 9e15) - (t(b.cat) || 9e15) : (a, b) => t(b[s]) - t(a[s]);
    return rows.slice().sort(c);
  }

  async function load(park, force) {
    if (D[park] && !force && Date.now() - D[park].t < 5 * 60e3) return;
    const r = await O.sb.rpc('people_filter_data', { p_park: park });
    if (r.error) throw new Error(r.error.message);
    D[park] = Object.assign(r.data, { t: Date.now() });
  }
  // Fleet-ից՝ հենց այս պահի գիծը։ Չստացվեց → մնում է բազայի վերջին վիճակը՝ իր ժամով
  async function live(park, force) {
    if (busy) return; busy = true; paintLive();
    try {
      const { data: { session } } = await O.sb.auth.getSession();
      const r = await fetch(O.url + '/functions/v1/fleet-live', { method: 'POST', headers: { apikey: O.key, Authorization: 'Bearer ' + session.access_token, 'content-type': 'application/json' }, body: JSON.stringify({ park }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || r.status);
      if (!D[park]) return;
      D[park].liveErr = false;
      if (j.rows) {
        const m = new Map(j.rows.map((x) => [x.id, x]));
        let unknown = 0;
        D[park].rows.forEach((p) => { const x = m.get(p.id); if (x) { p.cur = x.s; p.cat = x.at; m.delete(p.id); } else if (line(p.cur) !== 'off') { p.cur = 'offline'; p.cat = j.at; } });
        unknown = m.size;
        if (unknown && !force) await load(park, true);   // հենց նոր գրանցված մարդ
      } else if (new Date(j.at) > new Date(D[park].live_at || 0)) await load(park, true);
      D[park].live_at = j.at;
    } catch (e) { if (D[park]) D[park].liveErr = true; } finally { busy = false; }
    if (alive() && S.park === park) paint();
  }

  // ── էկրանը ──
  async function open(o) {
    O = o; clearInterval(timer);
    let sv0 = {}; try { sv0 = JSON.parse(sessionStorage.getItem(KEY + o.park) || '{}'); } catch (e) {}
    S = { park: o.park, pre: sv0.pre === undefined ? 'on' : sv0.pre, f: sv0.f || {}, q: '', sort: sv0.sort || 'lo', limit: 60 };
    o.el.innerHTML = `<div class="ff${o.light ? ' light' : ''}">
      <div class="ff-live"></div><div class="ff-pre"></div>
      <label class="ff-q">${IC.find}<input type="search" autocomplete="off" aria-label="Որոնել անունով կամ համարով"></label>
      <div class="ff-act"></div><div class="ff-bar"></div><div class="ff-list"><div class="ff-load"><span class="spin"></span></div></div></div>`;
    const root = o.el.firstElementChild, inp = root.querySelector('input');
    inp.oninput = () => { S.q = inp.value.trim(); S.limit = 60; paint(); };
    root.onclick = click;
    root.onchange = (e) => { if (e.target.matches('.ff-sort')) { S.sort = e.target.value; save(); paint(); } };
    const park = o.park;
    try { await load(park); } catch (e) { if (alive()) root.querySelector('.ff-list').innerHTML = `<p class="ff-none"><b>Չստացվեց</b>${esc(e.message)}</p>`; return; }
    if (!alive() || S.park !== park) return;
    paint(); live(park);
    timer = setInterval(() => { if (!alive()) return clearInterval(timer); if (document.visibilityState === 'visible') live(S.park); }, 60000);
  }
  function click(e) {
    const c = (s) => e.target.closest(s);
    let b;
    if ((b = c('[data-pre]'))) { S.pre = S.pre === b.dataset.pre ? null : b.dataset.pre; S.limit = 60; save(); return paint(); }
    if ((b = c('[data-del]'))) { delete S.f[b.dataset.del]; S.limit = 60; save(); return paint(); }
    if ((b = c('[data-edit]'))) return sheet(b.dataset.edit);
    if (c('[data-add]')) return sheet();
    if (c('[data-clear]')) { S.f = {}; S.pre = null; S.q = ''; O.el.querySelector('.ff-q input').value = ''; S.limit = 60; save(); return paint(); }
    if (c('[data-live]')) { load(S.park, true).then(() => live(S.park, true)).catch(() => {}); return; }
    if (c('[data-more]')) { S.limit += 100; return paint(); }
    if ((b = c('[data-ffcall]'))) { const r = D[S.park].rows.find((x) => x.id === b.dataset.ffcall); if (O.onCall) { e.preventDefault(); O.onCall(S.park, r); } return; }
    if ((b = c('[data-ffopen]'))) { const id = b.dataset.ffopen; if (O.onOpen) return O.onOpen(S.park, id); return person(D[S.park].rows.find((x) => x.id === id)); }
  }
  function paintLive() {
    const d = D[S.park], el = O.el.querySelector('.ff-live'); if (!el) return;
    el.innerHTML = `<span><i class="${busy ? 'w' : d && d.liveErr ? 'e' : ''}"></i>${busy ? 'Ստուգում եմ Ֆլիթում' : d && d.live_at ? (d.liveErr ? 'Ֆլիթը չպատասխանեց · վերջինը՝ ' : 'Ֆլիթից՝ ') + dayL(d.live_at) : ''}</span><button type="button" data-live aria-label="Թարմացնել"${busy ? ' disabled' : ''}>${IC.re}<span>Թարմացնել</span></button>`;
  }
  function paint() {
    const el = O.el.firstElementChild; if (!el) return;
    paintLive();
    const base = rowsFor('pre');
    el.querySelector('.ff-pre').innerHTML = PRE.map(([k, l, fn, c]) => `<button type="button" data-pre="${k}" class="${c}${S.pre === k ? ' on' : ''}" aria-pressed="${S.pre === k}"><b>${num(base.filter(fn).length)}</b><span>${l}</span></button>`).join('');
    const act = F.filter((f) => S.f[f.k] && S.f[f.k].length);
    el.querySelector('.ff-act').innerHTML = `<button type="button" class="ff-add" data-add>${IC.plus}Ֆիլտր</button>`
      + act.map((f) => { const v = S.f[f.k].map((x) => (f.date ? dateLabel(f, x) : label(f, x))); return `<span class="ff-chip"><button type="button" data-edit="${f.k}"><small>${f.l}</small>${esc(v[0])}${v.length > 1 ? ' +' + (v.length - 1) : ''}</button><button type="button" data-del="${f.k}" aria-label="Հանել՝ ${f.l}">${IC.x}</button></span>`; }).join('')
      + (act.length || S.pre || S.q ? '<button type="button" class="ff-clr" data-clear>Մաքրել</button>' : '');
    const rows = sorted(rowsFor());
    el.querySelector('.ff-bar').innerHTML = `<b>${num(rows.length)} ${S.park === 'dlv' ? 'առաքիչ' : 'վարորդ'}</b><select class="ff-sort" aria-label="Դասավորել">${SORT.map(([k, l]) => `<option value="${k}"${S.sort === k ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
    el.querySelector('.ff-list').innerHTML = rows.length ? rows.slice(0, S.limit).map(rowH).join('') + (rows.length > S.limit ? '<button type="button" class="ff-more" data-more>Ցույց տալ ավելին</button>' : '')
      : '<p class="ff-none"><b>Այսպիսի մարդ հիմա չկա</b>Հանիր ֆիլտրերից մեկը կամ սեղմիր «Մաքրել»։</p>';
  }
  const dur = (at) => { if (!at) return ''; const m = Math.max(0, Math.round((Date.now() - new Date(at)) / 6e4)); return m < 60 ? m + ' ր' : m < 2880 ? Math.round(m / 60) + ' ժ' : Math.round(m / 1440) + ' օր'; };
  function rowH(r) {
    const l = line(r.cur), tel = String(r.ph || '').replace(/[^\d+]/g, '');
    const s = [r.o ? num(r.o) + ' պատվեր' : 'Դեռ 0 պատվեր', r.lo ? 'վերջինը՝ ' + dayL(r.lo) : r.f1 ? 'առաջին անգամ գծում՝ ' + dayL(r.f1) : r.reg ? 'գրանցվել է ' + dayL(r.reg) : ''].filter(Boolean).join(' · ');
    return `<div class="ff-row"><button type="button" class="ff-p" data-ffopen="${esc(r.id)}"><span class="ff-n">${esc(r.n || 'Անանուն')}</span><span class="ff-s ${l}"><i></i>${r.g === 'archive' ? 'Արխիվ' : LINE[l]}${l !== 'off' && r.cat ? ' · ' + dur(r.cat) : ''}${r.bl ? '<em>Բալանսը ցածր է՝ ' + num(r.b) + ' ֏</em>' : ''}</span><span class="ff-m">${s}</span></button>`
      + (tel ? `<a class="ff-call" href="tel:${esc(tel)}" data-ffcall="${esc(r.id)}" aria-label="Զանգել ${esc(r.n || '')}">${IC.call}</a>` : '') + '</div>';
  }

  // ── ներքևի թերթը. ֆիլտրերի ցանկ → արժեքներ ──
  function shell(html) {
    close();
    const w = document.createElement('div'); w.className = 'ff-sh' + (O.light ? ' light' : ''); w.id = 'ffsh';
    w.innerHTML = `<div class="ff-sh-in" role="dialog" aria-modal="true">${html}</div>`;
    document.getElementById('app').appendChild(w);
    return w;
  }
  function close() { const s = document.getElementById('ffsh'); if (s) s.remove(); }
  const foot = (k) => `<div class="ff-f">${k ? '<button type="button" class="g" data-reset>Հանել</button>' : ''}<button type="button" class="p" data-done>Ցույց տալ ${num(rowsFor().length)}</button></div>`;
  function sheet(k) {
    if (!k) {
      const w = shell(`<div class="ff-h"><h3>Ֆիլտրեր</h3><button type="button" data-done aria-label="Փակել">${IC.x}</button></div><div class="ff-o">`
        + F.map((f) => { const v = (S.f[f.k] || []).map((x) => (f.date ? dateLabel(f, x) : label(f, x))); return `<button type="button" data-k="${f.k}"><span>${f.l}</span>${v.length ? `<b>${esc(v.join(', '))}</b>` : ''}${IC.chev}</button>`; }).join('') + `</div>${foot()}`);
      w.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) return sheet(b.dataset.k); if (e.target === w || e.target.closest('[data-done]')) close(); };
      return;
    }
    const f = FK[k], cur = () => S.f[k] || [], pool = rowsFor(k);
    let opts;
    if (f.date) opts = (f.fut ? DPF : DP).map(([v, l]) => [v, l, pool.filter((r) => dateOk(r[k], v)).length]);
    else {
      const m = {};
      pool.forEach((r) => { const g = f.get(r); (Array.isArray(g) ? (g.length ? g : [NO]) : [g == null || g === '' ? NO : String(g)]).forEach((v) => { m[v] = (m[v] || 0) + 1; }); });
      cur().forEach((v) => { m[v] = m[v] || 0; });
      const i = (v) => (v === NO ? 999 : f.ord ? (f.ord.indexOf(v) + 1 || 900) : 0);
      opts = Object.keys(m).sort((a, b) => i(a) - i(b) || m[b] - m[a]).map((v) => [v, label(f, v), m[v]]);
    }
    const rg = f.date ? (cur().find((v) => v[0] === 'r') || 'r::').split(':') : null;
    const w = shell(`<div class="ff-h"><button type="button" data-back aria-label="Բոլոր ֆիլտրերը">${IC.back}</button><h3>${f.l}</h3><button type="button" data-done aria-label="Փակել">${IC.x}</button></div><div class="ff-o">`
      + opts.map(([v, l, n]) => `<button type="button" data-v="${esc(v)}" aria-pressed="${cur().includes(v)}" class="${cur().includes(v) ? 'on' : ''}"><i>${IC.check}</i><span>${esc(l)}</span><small>${num(n)}</small></button>`).join('')
      + (opts.length ? '' : '<p class="ff-none">Այս ընտրությամբ մարդ չկա</p>')
      + (f.date ? `<div class="ff-r"><label>Սկսած<input type="date" data-a value="${rg[1]}"></label><label>Մինչև<input type="date" data-b value="${rg[2]}"></label></div>` : '')
      + `</div>${foot(k)}`);
    const set = (v) => { if (v.length) S.f[k] = v; else delete S.f[k]; S.limit = 60; save(); paint(); w.querySelector('.p').textContent = 'Ցույց տալ ' + num(rowsFor().length);
      w.querySelectorAll('[data-v]').forEach((b) => { const x = cur().includes(b.dataset.v); b.classList.toggle('on', x); b.setAttribute('aria-pressed', x); }); };
    w.onclick = (e) => {
      const b = e.target.closest('[data-v]');
      if (b) { const v = b.dataset.v, c = cur(); if (f.date) { w.querySelectorAll('input').forEach((i) => { i.value = ''; }); return set(c.includes(v) ? [] : [v]); } return set(c.includes(v) ? c.filter((x) => x !== v) : c.concat(v)); }
      if (e.target.closest('[data-back]')) return sheet();
      if (e.target.closest('[data-reset]')) { set([]); return close(); }
      if (e.target === w || e.target.closest('[data-done]')) close();
    };
    if (f.date) w.onchange = () => { const a = w.querySelector('[data-a]').value, b = w.querySelector('[data-b]').value; set(a || b ? [`r:${a}:${b}`] : []); };
  }
  // տիրոջ հավելվածում՝ մարդու համառոտ քարտը (աշխատակիցը ունի իր ամբողջական էջը)
  function person(r) {
    const l = line(r.cur), v = (k) => { const g = FK[k].get(r); return Array.isArray(g) ? g.map((x) => label(FK[k], x)).join(', ') : g == null || g === '' ? '' : label(FK[k], g); };
    const kv = [['Հիմա', LINE[l] + (r.cat ? ' · ' + (l === 'off' ? dayL(r.cat) + '-ից' : dur(r.cat)) : '')], ['Հեռախոս', r.ph], ['Պատվերներ', num(r.o)], ['Վերջին պատվերը', r.lo && dayL(r.lo)], ['Առաջին անգամ գծում', r.f1 && dayL(r.f1)], ['Առաջին պատվերը', r.fo && dayL(r.fo)],
      ['Բալանս', r.b == null ? '' : num(r.b) + ' ֏'], ['Գրանցվել է', r.reg && dayL(r.reg)]].concat(['st', 'pf', 'v', 'ow', 'tb', 'ca', 'rule', 'src', 'resp', 'ci', 'city', 'ws'].map((k) => [FK[k].l, v(k)])).filter((x) => x[1]);
    const w = shell(`<div class="ff-h"><h3>${esc(r.n || 'Անանուն')}</h3><button type="button" data-done aria-label="Փակել">${IC.x}</button></div><div class="ff-o ff-kv">${kv.map(([a, b]) => `<div><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>`
      + (r.ph ? `<div class="ff-f"><a class="p" href="tel:${esc(String(r.ph).replace(/[^\d+]/g, ''))}">Զանգել</a></div>` : ''));
    w.onclick = (e) => { if (e.target === w || e.target.closest('[data-done]')) close(); };
  }
  return { open, close };
})();
