// «Վարորդներ» և «Առաքիչներ» աշխատակցի հավելվածում (2026-11-28, db\0052. Գարիկ. «վարորդներին առանձին բաժին ներքևում, առաքիչներին առանձին բաժին …
// երբ գրանցվեց, երբ անցավ ֆոտովերահսկումը, երբ մտավ գիծ, երբ արեց առաջին պատվերը, բալանսը, լիցքավորումները ըստ ամսի … կարմիր նշան, եթե այլ տեղ է …
// եթե աշխատակիցը զանգ կատարի, ավտոմատ նշումներ գնա՝ երբ է զանգել ու ինչ պատասխան է ստացել» + «արխիվի օրական զանգերի պլան, Կասկադ ցուցակ,
// զանգի ամսաթիվը, տևողությունը, պատասխանը, պատասխանից՝ հաջորդ զանգը»)։
// Զանգը. «Զանգել»-ը բացում է հեռախոսը (tel:) և նույն պահին գրանցում է զանգը (people_call_start)։ Հավելված վերադառնալիս տևողությունը
// = հավելվածից դուրս մնացած ժամանակը (iPhone-ը իրական տևողությունը կայքին չի տալիս), ու բացվում է «Ինչ եղավ» թերթը։ Արդյունքից՝ հաջորդ զանգը
// (call_next, կարելի է փոխել)։ Չպահված զանգը հիշվում է (localStorage) և հարցվում է հաջորդ բացելիս։
window.HWPeople = (function () {
  let sb, app, esc, onTab;
  const YV = 4 * 3600e3;
  const yv = (at) => new Date(new Date(at).getTime() + YV);
  const pad = (n) => String(n).padStart(2, '0');
  const MON = ['հունվ', 'փետր', 'մարտ', 'ապր', 'մայիս', 'հունիս', 'հուլիս', 'օգոս', 'սեպտ', 'հոկտ', 'նոյ', 'դեկտ'];
  const MONL = ['Հունվար', 'Փետրվար', 'Մարտ', 'Ապրիլ', 'Մայիս', 'Հունիս', 'Հուլիս', 'Օգոստոս', 'Սեպտեմբեր', 'Հոկտեմբեր', 'Նոյեմբեր', 'Դեկտեմբեր'];
  const dkey = (at) => yv(at).toISOString().slice(0, 10);
  const hm = (at) => { const d = yv(at); return pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()); };
  // «այսօր 14:20», «երեկ 09:10», «վաղը 11:00», «3 դեկտ 11:00», «12.10.2025»
  function when(at, withTime = true) {
    if (!at) return '';
    const k = dkey(at), t = dkey(Date.now()), d = yv(at);
    const day = k === t ? 'այսօր' : k === dkey(Date.now() - 864e5) ? 'երեկ' : k === dkey(Date.now() + 864e5) ? 'վաղը'
      : (d.getUTCFullYear() === yv(Date.now()).getUTCFullYear() ? d.getUTCDate() + ' ' + MON[d.getUTCMonth()] : pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear());
    return withTime ? day + ' ' + hm(at) : day;
  }
  const dateL = (at) => { if (!at) return ''; const d = yv(at); return pad(d.getUTCDate()) + '.' + pad(d.getUTCMonth() + 1) + '.' + d.getUTCFullYear(); };
  const ago = (at) => {
    if (!at) return '';
    const s = (Date.now() - new Date(at).getTime()) / 1000;
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + ' ր առաջ';
    if (s < 86400) return Math.round(s / 3600) + ' ժ առաջ';
    const d = Math.round(s / 86400); return d < 60 ? d + ' օր առաջ' : Math.round(d / 30) + ' ամիս առաջ';
  };
  const amd = (n) => (n == null ? '—' : Math.round(Number(n)).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ֏');   // թիվը տողից տող չի կիսվում
  const durL = (s) => { if (s == null) return ''; s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m ? m + ' ր ' + pad(s % 60) + ' վ' : s + ' վ'; };
  const phoneL = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 11 && d.startsWith('374') ? '+374 ' + d.slice(3, 5) + ' ' + d.slice(5, 8) + ' ' + d.slice(8) : (p || ''); };
  const tel = (p) => { const d = String(p || '').replace(/\D/g, ''); return d.length === 8 ? '+374' + d : d.length === 9 && d[0] === '0' ? '+374' + d.slice(1) : '+' + d; };
  const sv = (body, w = 24, sw = 2) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const IC = {
    chat: sv('<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>'),
    car: sv('<path d="M5 16V11l1.8-4.2A2 2 0 0 1 8.6 5.6h6.8a2 2 0 0 1 1.8 1.2L19 11v5"/><path d="M3.5 16h17v2.5a1 1 0 0 1-1 1H18a1 1 0 0 1-1-1V18H7v.5a1 1 0 0 1-1 1H4.5a1 1 0 0 1-1-1z"/><path d="M5 11h14"/><circle cx="7.5" cy="13.6" r=".6"/><circle cx="16.5" cy="13.6" r=".6"/>'),
    box: sv('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/><path d="m7.5 5.5 9 5"/>'),
    phone: sv('<path d="M5 4h3.5l1.6 4-2.1 1.3a11 11 0 0 0 5.7 5.7l1.3-2.1 4 1.6V18a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>', 22, 2),
    wa: sv('<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.1 3.1z"/><path d="M9 9.2c0 3 2.8 5.8 5.8 5.8l1-1.4-2-1-1 .8a4.6 4.6 0 0 1-2.2-2.2l.8-1-1-2z"/>', 22, 1.8),
    note: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', 22, 2),
    check: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 14, 3),
  };

  // ── ներքևի ներդիրները (WhatsApp-ի «Чаты»-ի պես) ──
  let counts = { chats: 0, taxi: 0, dlv: 0 }, countsAt = 0;
  function tabbar(active) {
    const t = (k, label, ic, n) => `<button type="button" class="pp-tab${active === k ? ' on' : ''}" data-tab="${k}">${ic}<span>${label}</span>${n ? `<i>${n > 99 ? '99+' : n}</i>` : ''}</button>`;
    return `<nav class="pp-tabs" id="pptabs">${t('chats', 'Չատեր', IC.chat, counts.chats)}${t('taxi', 'Վարորդներ', IC.car, counts.taxi)}${t('dlv', 'Առաքիչներ', IC.box, counts.dlv)}</nav>`;
  }
  function bindTabs() {
    const nav = document.getElementById('pptabs');
    if (nav) nav.onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) onTab(b.dataset.tab); };
  }
  async function refreshCounts(chatsUnread) {
    if (chatsUnread != null) counts.chats = chatsUnread;
    if (Date.now() - countsAt > 60000) {
      countsAt = Date.now();
      const [a, b] = await Promise.all([sb.rpc('people_home', { p_park: 'taxi' }), sb.rpc('people_home', { p_park: 'dlv' })]);
      if (!a.error) { counts.taxi = a.data.today; HOME.taxi = a.data; }
      if (!b.error) { counts.dlv = b.data.today; HOME.dlv = b.data; }
    }
    const nav = document.getElementById('pptabs');
    if (nav) { const act = (nav.querySelector('.on') || {}).dataset; nav.outerHTML = tabbar(act ? act.tab : ''); bindTabs(); }
  }

  // ── ցուցակը ──
  const HOME = {};
  let FLEET = null;   // Fleet-ի խմբերը (db\0068, fleet_counts). նույն ֆունկցիան է կարդում տիրոջ հավելվածը
  const FL = [['total', 'Ընդամենը'], ['new', 'Նոր'], ['active', 'Ակտիվ'], ['churn', 'Отток'], ['archive', 'Արխիվ']];
  const ST = { taxi: { filter: 'today', q: '', limit: 80 }, dlv: { filter: 'today', q: '', limit: 80 } };
  const TITLE = { taxi: 'Վարորդներ', dlv: 'Առաքիչներ' };
  let listSeq = 0, searchT = 0;
  async function showList(park) {
    const st = ST[park];
    app.classList.add('wa', 'wa-white', 'has-tabs');
    if (!document.getElementById('pplist') || document.getElementById('pplist').dataset.park !== park) {
      app.innerHTML = `<div class="wa-list" id="pplist" data-park="${park}"><h1>${TITLE[park]}</h1>
        <label class="wa-search">${HWTeam.IC.search}<input id="ppq" type="search" placeholder="Անուն կամ հեռախոս" autocomplete="off" value="${esc(st.q)}"></label>
        <button type="button" class="pp-ffb" id="ppffb">Ով է գծում հիմա · Ֆիլտրեր</button><div id="ppfleet"></div><div id="ppsum"></div><div class="wa-chips pp-chips" id="ppchips"></div><div id="pprows"><div class="loading" style="padding:40px 0"><span class="spin"></span></div></div></div>${tabbar(park)}`;
      bindTabs();
      document.getElementById('ppffb').onclick = () => { history.pushState({ f: 1 }, '', '#f/' + park); showFilter(park); };
      document.getElementById('ppq').addEventListener('input', (e) => { clearTimeout(searchT); st.q = e.target.value.trim(); st.limit = 80; searchT = setTimeout(() => loadRows(park), 250); });
    }
    const [H, F] = await Promise.all([sb.rpc('people_home', { p_park: park }), sb.rpc('fleet_counts')]);
    if (!F.error && F.data) FLEET = F.data;   // չի ստացվել → հին ընտրանքներով, ինչպես առաջ
    if (H.error) throw new Error(H.error.message);
    HOME[park] = H.data; counts[park] = H.data.today;
    paintHead(park);
    await loadRows(park);
    refreshCounts().catch(() => {});
  }
  // «Ֆիլտրեր» (29.12, ../fleet-filter.js, db\0069)՝ նույն էկրանը, ինչ տիրոջ հավելվածում. հասցեն՝ #f/<taxi|dlv>
  function showFilter(park) {
    app.classList.add('wa', 'wa-white'); app.classList.remove('has-tabs');
    app.innerHTML = `<div class="wa-top"><div class="wa-top-in"><button type="button" class="wa-back" id="wa-back" aria-label="Հետ">${HWTeam.IC.back}</button><span class="wa-who"><b>Ֆիլտրեր</b><small>${TITLE[park]}</small></span></div></div><div class="pp-page pp-ff" id="ffbox"></div>`;
    document.getElementById('wa-back').onclick = () => history.back();
    return HWFilter.open({ el: document.getElementById('ffbox'), park, sb, url: window.GARIK_CONFIG.url, key: window.GARIK_CONFIG.anonKey, light: true,
      onOpen: (pk, id) => openCard(pk, id).catch((e) => alert('Չստացվեց՝ ' + e.message)) });
  }
  function paintHead(park) {
    const h = HOME[park], st = ST[park], fl = FLEET && FLEET[park];
    const fb = document.getElementById('ppfleet');
    if (fb && fl) {
      fb.innerHTML = `<div class="pp-fl"><p>Yandex Fleet<small>${fl.at ? 'թարմ՝ ' + ago(fl.at) : ''}</small></p><div>`
        + FL.map(([k, l]) => `<button type="button" data-fl="${k}" class="${st.filter === 'fl:' + k ? 'on' : ''}"><b>${fl[k]}</b><span>${l}</span></button>`).join('') + '</div></div>';
      fb.onclick = (e) => { const b = e.target.closest('[data-fl]'); if (!b) return; st.filter = 'fl:' + b.dataset.fl; st.limit = 80; paintHead(park); loadRows(park); };
    }
    const sum = document.getElementById('ppsum');
    if (sum) sum.innerHTML = `<div class="pp-sum"><div><b>${h.today}</b><span>զանգ այսօր</span></div><div><b>${h.called}</b><span>արված</span></div>`
      + `<div><b class="${h.overdue ? 'red' : ''}">${h.overdue}</b><span>ուշացած</span></div></div>`;
    const chips = [['today', 'Այսօր', h.today], ['new', fl ? 'Վերջին 14 օր' : 'Նոր', h.new]].concat(fl ? [] : [['archive', 'Արխիվ', h.archive]])
      .concat((h.lists || []).map((l) => ['list:' + l.name, l.name, l.n]))
      .concat([['flag', 'Այլ պարկ', h.flag], ['called', 'Զանգվածներ', h.called]]).concat(fl ? [] : [['all', 'Բոլորը', h.all]]);
    const el = document.getElementById('ppchips');
    if (el) {
      el.innerHTML = chips.map(([k, l, n]) => `<button type="button" class="wa-chip${st.filter === k ? ' on' : ''}" data-f="${esc(k)}">${esc(l)}${n != null ? `<small>${n}</small>` : ''}</button>`).join('');
      el.onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; st.filter = b.dataset.f; st.limit = 80; paintHead(park); loadRows(park); };
    }
  }
  async function loadRows(park) {
    const st = ST[park], seq = ++listSeq;
    const R = st.filter.startsWith('fl:') ? await sb.rpc('people_fleet_list', { p_park: park, p_seg: st.filter.slice(3), p_q: st.q || null, p_limit: st.limit + 1 })
      : await sb.rpc('people_list', { p_park: park, p_filter: st.filter, p_q: st.q || null, p_limit: st.limit + 1 });
    if (seq !== listSeq) return;
    const box = document.getElementById('pprows'); if (!box) return;
    if (R.error) { box.innerHTML = `<p class="pp-empty">Չստացվեց՝ ${esc(R.error.message)}</p>`; return; }
    const rows = R.data || [], more = rows.length > st.limit;
    if (!rows.length) {
      const e = st.q ? '<b>Ոչինչ չգտնվեց</b>Փորձիր այլ անուն կամ համար։'
        : st.filter === 'today' && HOME[park] && HOME[park].dayoff ? '<b>Կիրակի է՝ հանգստյան օր</b>Զանգերը կշարունակվեն երկուշաբթի։ Կիրակիի համար պլան չի կազմվում։'
        : st.filter === 'today' ? '<b>Այսօրվա զանգերն արված են</b>Նոր զանգ պլանավորվելիս կհայտնվի այստեղ։'
        : st.filter === 'called' ? '<b>Այսօր դեռ զանգ չկա</b>' : '<b>Այստեղ դեռ ոչ ոք չկա</b>';
      box.innerHTML = `<p class="pp-empty">${e}</p>`; return;
    }
    box.innerHTML = rows.slice(0, st.limit).map((r) => rowHtml(park, r, st.filter)).join('') + (more ? '<button type="button" class="pp-more" id="ppmore">Ցույց տալ ավելին</button>' : '');
    box.onclick = (e) => {
      const c = e.target.closest('[data-call]');
      if (c) { e.stopPropagation(); const r = rows.find((x) => x.id === c.dataset.call); if (r) startCall(park, r.id, r.phone, r.name); return; }
      const o = e.target.closest('[data-open]');
      if (o) openCard(park, o.dataset.open);
      if (e.target.id === 'ppmore') { st.limit += 120; loadRows(park); }
    };
  }
  function rowHtml(park, r, filter) {
    const dot = r.cur === 'free' || r.cur === 'online' ? '<em></em>' : /busy|order|driving|transporting|waiting/.test(r.cur || '') ? '<em class="busy"></em>' : '';
    const av = `<span class="pp-av"><span class="wa-av${r.arch ? ' arch' : ''}" style="width:50px;height:50px;font-size:21px">${esc(((r.name || '?').trim().charAt(0) || '?').toUpperCase())}</span>${dot}</span>`;
    let time = '', tcls = '';
    if (filter === 'today' && r.plan) { const late = new Date(r.plan) < new Date(new Date(Date.now() + YV).toISOString().slice(0, 10) + 'T00:00:00+04:00'); time = late ? 'ուշացած' : hm(r.plan); tcls = late ? 'late' : new Date(r.plan) <= new Date() ? 'due' : ''; }
    else if (filter === 'today') time = '';
    else if (filter === 'called' && r.lc) time = hm(r.lc);
    else if (filter === 'new' && r.reg) time = when(r.reg, false);
    else if (r.last) time = when(r.last, false);
    const tags = [];
    if (r.flag === 2) tags.push('<span class="pp-tag red">Այլ պարկում</span>'); else if (r.flag === 1) tags.push('<span class="pp-tag amber">Եղել է այլ պարկում</span>');
    if (r.blocked && !r.arch && !/^Բալանս/.test(r.why || '')) tags.push('<span class="pp-tag red">Բալանս</span>');
    if (r.arch && filter !== 'archive' && filter !== 'fl:archive') tags.push('<span class="pp-tag">Արխիվ</span>');
    if (filter === 'today' && r.list && r.list !== 'Հետզանգ') tags.push(`<span class="pp-tag blue">${esc(r.list)}</span>`);
    const sub = r.why ? `<span class="pp-sub why"><span>${esc(r.why)}</span>${tags.join('')}</span>`
      : `<span class="pp-sub"><span>${r.orders ? r.orders + ' պատվեր' : 'Պատվեր չկա'}${r.last ? ' · վերջինը ' + ago(r.last) : r.reg ? ' · գրանցվել է ' + when(r.reg, false) : ''}</span>${tags.join('')}</span>`;
    const last = r.lc ? `<span class="pp-last">📞 ${when(r.lc)}${r.lo ? ' · ' + esc(r.lo) : ' · արդյունքը նշված չէ'}</span>` : '';
    const call = r.phone ? `<button type="button" class="pp-call" data-call="${esc(r.id)}" aria-label="Զանգել">${IC.phone}</button>` : '';
    return `<div class="wa-row pp-row" role="button" tabindex="0" data-open="${esc(r.id)}">${av}<span class="wa-row-b"><span class="wa-row-l"><b>${esc(r.name || 'Անանուն')}</b><time class="${tcls}">${esc(time)}</time></span>${sub}${last}</span>${call}</div>`;
  }

  // ── մարդու էջը ──
  let CARD = null;
  async function openCard(park, id) {
    history.pushState({ p: 1 }, '', '#p/' + park + '/' + encodeURIComponent(id));
    await showCard(park, id);
  }
  async function showCard(park, id) {
    app.classList.add('wa'); app.classList.remove('wa-white', 'has-tabs');
    if (!CARD || CARD.id !== id) app.innerHTML = `<div class="wa-top"><div class="wa-top-in"><button type="button" class="wa-back" id="wa-back" aria-label="Հետ">${HWTeam.IC.back}</button><span class="wa-who"><b>${park === 'dlv' ? 'Առաքիչ' : 'Վարորդ'}</b><small>բեռնվում է…</small></span></div></div><div class="pp-page"><div class="loading" style="padding:60px 0"><span class="spin"></span></div></div>`;
    document.getElementById('wa-back').onclick = () => history.back();
    const R = await sb.rpc('people_card', { p_park: park, p_id: id });
    if (R.error) throw new Error(R.error.message);
    CARD = R.data;
    paintCard();
  }
  const STATUS = { free: 'Գծում է, ազատ', online: 'Գծում է', busy: 'Զբաղված է', in_order_free: 'Պատվերի վրա', in_order_busy: 'Պատվերի վրա', driving: 'Պատվերի վրա', offline: 'Գծից դուրս' };
  // Fleet-ի ռուսերեն պիտակները՝ հայերեն (անծանոթը մնում է ինչպես կա)
  const RU = [[/не провер\w* idnp/i, 'IDNP-ն ստուգված չէ'], [/новичк\w*\s*<\s*50/i, 'Նորեկ · <50 պատվեր'], [/новичк\w*.*месяц/i, 'Նորեկ · <1 ամիս'],
    [/^нарушени/i, 'Խախտումներ'], [/ограничен\w* доступ/i, 'Պատվերները սահմանափակ են'], [/органическ/i, 'Ինքն է եկել'], [/социальн/i, 'Սոց. ցանցեր'],
    [/канал не указан|не указан/i, 'Նշված չէ'], [/^fleet$|парк/i, 'Պարկը (Fleet)'], [/реферал|приглас/i, 'Հրավերով']];
  const hy = (s) => { for (const [re, t] of RU) if (re.test(s || '')) return t; return s; };
  function paintCard() {
    const c = CARD, park = c.park;
    const phone = (c.phones || [])[0];
    const on = c.cur && c.cur !== 'offline';
    const tags = [];
    if (c.scoring && c.scoring.now > 0) tags.push('<span class="pp-tag red">Այլ պարկում է</span>');
    else if (c.scoring && c.scoring.other > 0) tags.push('<span class="pp-tag amber">Եղել է այլ պարկում</span>');
    if (c.scoring && c.scoring.debt) tags.push('<span class="pp-tag red">Պարտք ունի</span>');
    if (c.arch) tags.push('<span class="pp-tag">Արխիվ</span>');
    if (c.blocked && !c.arch) tags.push('<span class="pp-tag red">Բալանսը սպառված</span>');
    (c.lists || []).forEach((l) => tags.push(`<span class="pp-tag blue">${esc(l)}</span>`));
    (c.badges || []).slice(0, 3).forEach((b) => tags.push(`<span class="pp-tag${/idnp|нарушени|ограничен/i.test(b) ? ' amber' : ''}">${esc(hy(b))}</span>`));
    const top = `<div class="wa-top"><div class="wa-top-in"><button type="button" class="wa-back" id="wa-back" aria-label="Հետ">${HWTeam.IC.back}</button>`
      + `<span class="wa-who"><b>${esc(c.name || '')}</b><small>${park === 'dlv' ? 'Առաքիչ' : 'Վարորդ'}${c.cur ? ' · ' + esc(STATUS[c.cur] || c.cur) : ''}</small></span></div></div>`;
    const hero = `<div class="pp-hero"><span class="wa-av${c.arch ? ' arch' : ''}" style="width:76px;height:76px;font-size:32px">${esc(((c.name || '?').trim().charAt(0) || '?').toUpperCase())}</span>`
      + `<h2>${esc(c.name || 'Անանուն')}</h2>${phone ? `<div class="ph">${esc(phoneL(phone))}</div>` : '<div class="ph">Հեռախոս չկա</div>'}`
      + `<div class="st${on ? ' on' : ''}">${c.cur ? esc(STATUS[c.cur] || c.cur) + (c.cur_at ? ' · ' + ago(c.cur_at) : '') : ''}</div>`
      + (tags.length ? `<div class="pp-tags">${tags.join('')}</div>` : '')
      + `<div class="pp-acts"><button type="button" class="pp-act call" id="ppcall"${phone ? '' : ' disabled'}>${IC.phone}Զանգել</button>`
      + `<a class="pp-act" id="ppwa"${phone ? ` href="https://wa.me/${tel(phone).replace('+', '')}" target="_blank" rel="noopener"` : ''}>${IC.wa}WhatsApp</a>`
      + `<button type="button" class="pp-act" id="ppnote">${IC.note}Նշում</button></div></div>`;
    // պլան
    let plan = '';
    const open = (c.calls || []).find((k) => k.kind === 'call' && !k.o && k.mine);
    if (c.plan && c.plan.at) {
      const t = new Date(c.plan.at), sod = new Date(new Date(Date.now() + YV).toISOString().slice(0, 10) + 'T00:00:00+04:00');
      const cls = t < sod ? 'late' : t <= new Date() ? 'due' : '';
      plan = `<div class="pp-plan ${cls}"><span>Հաջորդ զանգը՝ <b>${when(c.plan.at)}</b>${cls === 'late' ? ' (ուշացած)' : ''}<small>${esc([c.plan.list, c.plan.reason].filter((x, i, a) => x && a.indexOf(x) === i).join(' · '))}</small></span><button type="button" id="ppplan">Փոխել</button></div>`;
    } else plan = `<div class="pp-plan"><span>Պլանավորված զանգ չկա</span><button type="button" id="ppplan">Պլանավորել</button></div>`;
    // ընթացքը
    const steps = c.steps || [];
    let firstMissing = true;
    const stepsH = steps.map((s) => {
      const ok = !!s.at;
      let cls = ok ? 'ok' : '', sub = ok ? dateL(s.at) + ' · ' + hm(s.at) : '';
      if (!ok) {
        if (s.known === false) sub = 'տվյալը դեռ չկա';
        else if (firstMissing && !c.arch) { cls = 'now'; sub = 'դեռ ոչ'; firstMissing = false; }
        else sub = 'դեռ ոչ';
      }
      return `<div class="pp-step ${cls}"><i>${ok ? IC.check : ''}</i><div><b>${esc(s.t)}</b><small>${sub}</small></div></div>`;
    }).join('');
    // աշխատանք
    const kv = (k, v, cls) => v == null || v === '' ? '' : `<div class="pp-kv"><span>${k}</span><b class="${cls || ''}">${v}</b></div>`;
    const work = kv('Վիճակը', c.arch ? 'Արխիվ' : c.ws === 'working' ? 'Աշխատում է' : esc(c.ws || ''))
      + kv('Պատվերներ', c.orders ? c.orders + (c.last_order ? ' · վերջինը ' + when(c.last_order) : '') : 'Չկա')
      + kv('Վարկանիշ', c.rating != null ? Number(c.rating).toFixed(2) : '')
      + kv('Առաջնահերթություն', c.priority != null ? String(c.priority) : '')
      + kv('Մեքենա', c.car ? esc(c.car) : '')
      + kv('Պայման', c.rule ? esc(c.rule) : '')
      + kv('Վարորդական', c.lic_exp ? 'մինչև ' + dateL(c.lic_exp) : '', c.lic_exp && new Date(c.lic_exp) < new Date(Date.now() + 30 * 864e5) ? 'red' : '')
      + kv('Աղբյուր', c.source ? esc(hy(c.source)) : '')
      + kv('Պատասխանատու', c.responsible ? esc(c.responsible) : '');
    const bal = kv('Բալանս', amd(c.balance), c.blocked ? 'red' : 'green') + kv('Սահմանը', c.limit != null ? amd(c.limit) : '')
      + (c.blocked && !c.arch ? '<p class="pp-hint">Բալանսը սահմանից ցածր է՝ Yandex-ը պատվեր չի տալիս, մինչև չլիցքավորի։</p>' : '');
    // լիցքավորումներ
    const tops = (c.topups || []);
    const topsH = tops.length ? tops.map((m) => {
      const d = new Date(m.m + 'T00:00:00Z');
      const by = (m.by || []).map((x) => `<span>${esc(x.p)} ${amd(x.a)}${x.n > 1 ? ' (' + x.n + ')' : ''}</span>`).join(' · ');
      return `<div class="pp-mon"><div class="r"><span>${MONL[d.getUTCMonth()]} ${d.getUTCFullYear()}</span><b>${amd(m.a)} · ${m.n} անգամ</b></div><small>${by}</small>`
        + (Number(m.fee) > 0 ? `<small class="fee">Վճարային համակարգը պահել է՝ ${amd(m.fee)}</small>` : '') + '</div>';
    }).join('') : '<p class="pp-hint">Վերջին 12 ամսում լիցքավորում չկա։</p>';
    // այլ պարկեր
    let parks = '';
    if (c.scoring) {
      const rep = (c.scoring.rep || []);
      parks = rep.map((x) => { const our = /hay ?way/i.test(x.park || ''); return `<div class="pp-park${!our && !x.to ? ' red' : ''}"><b>${esc(x.park || '—')}</b><span>${x.from ? 'սկսած ' + dateL(x.from) : ''}${x.to ? ' — ' + dateL(x.to) : !our ? ' · հիմա էլ' : ''}${x.debt ? ' · պարտք' : ''}</span></div>`; }).join('')
        + `<p class="pp-hint">Ստուգված է՝ ${when(c.scoring.at)}</p>`;
    }
    parks += c.scoring_asked ? '<p class="pp-hint">Ստուգումը հերթում է. արդյունքը կերևա մոտ 2 ժամում (Fleet-ը օրական 30 ստուգում է թույլ տալիս)։</p>'
      : `<button type="button" class="pp-btn" id="ppscore">${c.scoring ? 'Նորից ստուգել' : 'Ստուգել այլ պարկերը'}</button>`;
    // զանգեր
    const calls = (c.calls || []);
    const callsH = calls.length ? calls.map((k) => {
      if (k.kind === 'note') return `<div class="pp-li"><div class="h"><span>📝 ${when(k.at)}</span><span>${esc(k.by || '')}</span></div><div class="n">${esc(k.note || '')}</div></div>`;
      if (k.kind === 'auto') return `<div class="pp-li"><div class="h"><span>✓ ${when(k.at)}</span><span>համակարգը</span></div><div class="n">${esc(k.note || '')}</div></div>`;
      return `<div class="pp-li"><div class="h"><span>📞 ${dateL(k.at)} · ${hm(k.at)}</span>${k.dur != null ? `<span>${durL(k.dur)}</span>` : ''}<span>${esc(k.by || '')}</span></div>`
        + (k.o ? `<div class="o">${esc(k.oh)}</div>` : '<div class="o miss">Արդյունքը նշված չէ</div>')
        + (k.note ? `<div class="n">${esc(k.note)}</div>` : '')
        + (k.o && k.next ? `<div class="x">Հաջորդ զանգը՝ ${when(k.next)}</div>` : '')
        + (!k.o && k.mine ? `<button type="button" data-fix="${k.id}">Նշել արդյունքը</button>` : '') + '</div>';
    }).join('') : '<p class="pp-hint">Դեռ զանգ չի եղել։ «Զանգել»-ից հետո ամեն ինչ այստեղ կգրվի ինքնաբերաբար։</p>';

    // ցուցակի (Կասկադ…) տվյալները՝ պայմանը այն պարկում, նախկին ձեռագիր նշումը, մեքենան
    const ext = c.ws === 'external';
    const li = (c.list_info || []).map((x) => `<section class="pp-sec"><h3>${esc(x.list)}</h3>`
      + kv('Պայմանը այնտեղ', x.cond ? esc(x.cond) : '') + kv('Նախկին նշում', x.prev ? esc(x.prev.replace(/^★\s*/, '')) : '', x.prev && /^★/.test(x.prev) ? 'green' : '')
      + kv('Մեքենա', ext && x.car ? esc(x.car) : '') + kv('Վարորդական', x.license ? esc(x.license) : '')
      + (x.note ? `<p class="pp-hint">${esc(x.note)}</p>` : '')
      + (ext ? '<p class="pp-hint">HayWay-ում դեռ գրանցված չէ։</p>' : '') + '</section>').join('');
    if (ext) {
      app.innerHTML = top + `<div class="pp-page" id="pppage">${hero}${plan}${li}`
        + `<section class="pp-sec"><h3>Զանգեր և նշումներ<em>${calls.filter((k) => k.kind === 'call').length || ''}</em></h3>${callsH}</section></div>`;
    } else
    app.innerHTML = top + `<div class="pp-page" id="pppage">${hero}${plan}${li}`
      + `<section class="pp-sec"><h3>Զանգեր և նշումներ<em>${calls.filter((k) => k.kind === 'call').length || ''}</em></h3>${callsH}</section>`
      + `<section class="pp-sec"><h3>Ընթացքը</h3><div class="pp-steps">${stepsH}</div></section>`
      + `<section class="pp-sec"><h3>Այլ պարկեր</h3>${parks}</section>`
      + `<section class="pp-sec"><h3>Բալանս</h3>${bal}</section>`
      + `<section class="pp-sec"><h3>Լիցքավորումներ ըստ ամսի</h3>${topsH}</section>`
      + `<section class="pp-sec"><h3>Աշխատանք</h3>${work}</section></div>`;
    document.getElementById('wa-back').onclick = () => history.back();
    const cb = document.getElementById('ppcall'); if (cb && phone) cb.onclick = () => startCall(park, c.id, phone, c.name);
    document.getElementById('ppnote').onclick = () => noteSheet();
    document.getElementById('ppplan').onclick = () => planSheet();
    const sc = document.getElementById('ppscore');
    if (sc) sc.onclick = async () => { sc.disabled = true; const r = await sb.rpc('people_scoring_ask', { p_park: park, p_id: c.id }); if (r.error) { sc.disabled = false; alert('Չստացվեց՝ ' + r.error.message); return; } reloadCard(); };
    document.getElementById('pppage').addEventListener('click', (e) => { const f = e.target.closest('[data-fix]'); if (f) { const k = calls.find((x) => String(x.id) === f.dataset.fix); outcomeSheet({ id: k.id, park, pid: c.id, name: c.name, t0: new Date(k.at).getTime(), dur: k.dur }); } });
    if (open && !document.getElementById('ppsheet')) outcomeSheet({ id: open.id, park, pid: c.id, name: c.name, t0: new Date(open.at).getTime(), dur: open.dur });
  }
  async function reloadCard() { if (!CARD) return; const R = await sb.rpc('people_card', { p_park: CARD.park, p_id: CARD.id }); if (!R.error) { CARD = R.data; if (document.getElementById('pppage')) { const y = document.getElementById('pppage').scrollTop; paintCard(); document.getElementById('pppage').scrollTop = y; } } }

  // ── զանգ ──
  const PKEY = 'hw_pending_call';
  let pending = null, hiddenAt = 0;
  function savePending() { try { if (pending) localStorage.setItem(PKEY, JSON.stringify(pending)); else localStorage.removeItem(PKEY); } catch (e) {} }
  async function startCall(park, pid, phone, name) {
    // հեռախոսը բացվում է նույն պահին (iPhone-ը tel:-ը թույլ է տալիս միայն սեղմման պահին)
    const a = document.createElement('a'); a.href = 'tel:' + tel(phone); a.style.display = 'none'; document.body.appendChild(a); a.click(); a.remove();
    pending = { id: null, park, pid, name, t0: Date.now(), away: 0 };
    savePending();
    const r = await sb.rpc('people_call_start', { p_park: park, p_id: pid, p_phone: phone });
    if (r.error) { alert('Զանգը չգրանցվեց՝ ' + r.error.message); pending = null; savePending(); return; }
    pending.id = r.data; savePending();
    // եթե հավելվածը չթաքնվեց (օր.՝ համակարգչից), թերթը բացվում է անմիջապես
    setTimeout(() => { if (pending && pending.id === r.data && !hiddenAt && document.visibilityState === 'visible') outcomeSheet(pending); }, 1500);
  }
  document.addEventListener('visibilitychange', () => {
    if (!pending) return;
    if (document.visibilityState === 'hidden') { hiddenAt = Date.now(); return; }
    if (hiddenAt) { pending.away += Date.now() - hiddenAt; hiddenAt = 0; savePending(); }
    if (pending.id) {
      sb.rpc('people_call_back', { p_call: pending.id, p_sec: Math.round(pending.away / 1000) }).then(() => {}, () => {});
      if (!document.getElementById('ppsheet')) outcomeSheet(pending);
    }
  });
  const OUT = [['no_answer', 'Չպատասխանեց'], ['off', 'Անջատված է'], ['busy', 'Խնդրեց հետո զանգել'], ['will_work', 'Կաշխատի'], ['will_topup', 'Կլիցքավորի'],
    ['thinking', 'Կմտածի'], ['problem', 'Խնդիր ունի'], ['refused', 'Չի ուզում աշխատել'], ['other_park', 'Այլ պարկում է'], ['wrong', 'Սխալ համար'], ['done', 'Խոսեցինք']];
  // ավտոմատ հաջորդ զանգը (նույնը, ինչ սերվերի call_next-ը)՝ բառերով
  const AUTO = { no_answer: '3 ժամից', off: '3 ժամից', busy: '2 ժամից', will_work: '2 օրից', will_topup: 'վաղը', thinking: '3 օրից', problem: 'վաղը', refused: 'ամսից', other_park: 'ամսից', wrong: 'չկա', done: 'չկա' };
  const NEXT = [['auto', 'Ավտոմատ'], ['2h', '2 ժամից'], ['evening', 'Երեկոյան'], ['tomorrow', 'Վաղը'], ['3d', '3 օրից'], ['7d', 'Շաբաթից'], ['30d', 'Ամսից'], ['none', 'Պետք չէ']];
  function sheetShell(inner) {
    closeSheet();
    app.insertAdjacentHTML('beforeend', `<div class="wa-sheet pp-sheet" id="ppsheet"><div class="wa-sh-in">${inner}</div></div>`);
    return document.getElementById('ppsheet');
  }
  function closeSheet() { const s = document.getElementById('ppsheet'); if (s) s.remove(); }
  function outcomeSheet(p) {
    let dur = p.dur != null ? p.dur : Math.round((p.away || (Date.now() - p.t0)) / 1000);
    if (dur > 7200) dur = null;
    let oc = null, nx = 'auto';
    const sh = sheetShell(`<h4>Ինչ եղավ զանգը</h4><div class="sub">${esc(p.name || '')} · ${hm(p.t0)}</div>
      <div class="pp-dur"><span>Տևողությունը</span><button type="button" data-d="-30" aria-label="Պակաս">−</button><b id="ppdur">${dur == null ? '—' : durL(dur)}</b><button type="button" data-d="30" aria-label="Ավել">+</button></div>
      <div class="pp-oc" id="ppoc">${OUT.map(([k, l]) => `<button type="button" data-o="${k}">${l}</button>`).join('')}</div>
      <div class="pp-lab">Ինչ ասաց (կարճ)</div><textarea class="pp-note" id="ppn" rows="2" placeholder="Օրինակ՝ մեքենան վերանորոգման մեջ է, երկուշաբթի կսկսի"></textarea>
      <div class="pp-lab" id="ppnl">Հաջորդ զանգը</div><div class="pp-next" id="ppnx">${NEXT.map(([k, l]) => `<button type="button" class="wa-chip${k === 'auto' ? ' on' : ''}" data-n="${k}">${l}</button>`).join('')}</div>
      <div class="pp-err" id="pperr"></div>
      <button type="button" class="wa-sh-b" id="ppsave">Պահել</button><button type="button" class="wa-sh-b gray" id="pplater">Հետո նշեմ</button>
      ${Date.now() - p.t0 < 25 * 60e3 ? '<button type="button" class="wa-sh-b gray" id="ppcancel" style="background:transparent;color:#C62828">Չզանգեցի (սխալմամբ սեղմեցի)</button>' : ''}`);
    const paintNx = () => { const a = sh.querySelector('[data-n="auto"]'); a.textContent = oc ? 'Ավտոմատ՝ ' + AUTO[oc] : 'Ավտոմատ'; sh.querySelectorAll('[data-n]').forEach((b) => b.classList.toggle('on', b.dataset.n === nx)); };
    sh.onclick = async (e) => {
      const d = e.target.closest('[data-d]');
      if (d) { dur = Math.max(0, (dur || 0) + Number(d.dataset.d)); document.getElementById('ppdur').textContent = durL(dur); return; }
      const o = e.target.closest('[data-o]');
      if (o) { oc = o.dataset.o; sh.querySelectorAll('[data-o]').forEach((b) => b.classList.toggle('on', b === o)); paintNx(); document.getElementById('pperr').textContent = ''; return; }
      const n = e.target.closest('[data-n]');
      if (n) { nx = n.dataset.n; paintNx(); return; }
      if (e.target.id === 'pplater') { closeSheet(); pending = null; savePending(); return; }
      if (e.target.id === 'ppcancel') {
        e.target.disabled = true;
        await sb.rpc('people_call_cancel', { p_call: p.id });
        closeSheet(); pending = null; savePending();
        if (document.getElementById('pppage') && CARD && CARD.id === p.pid) reloadCard();
        return;
      }
      if (e.target.id === 'ppsave') {
        const note = document.getElementById('ppn').value.trim(), err = document.getElementById('pperr');
        if (!oc) { err.textContent = 'Ընտրիր, թե ինչ եղավ զանգը'; return; }
        if (oc === 'problem' && !note) { err.textContent = 'Գրիր, թե ինչ խնդիր ունի'; document.getElementById('ppn').classList.add('bad'); return; }
        e.target.disabled = true;
        const r = await sb.rpc('people_call_set', { p_call: p.id, p_outcome: oc, p_note: note || null, p_next: nx, p_dur: dur });
        if (r.error) { e.target.disabled = false; err.textContent = 'Չստացվեց՝ ' + r.error.message; return; }
        closeSheet(); pending = null; savePending(); countsAt = 0;
        toast('Պահվեց' + (r.data && r.data.next ? ' · հաջորդ զանգը՝ ' + when(r.data.next) : ''));
        if (document.getElementById('pppage') && CARD && CARD.id === p.pid) reloadCard();
        else if (document.getElementById('pplist')) showList(document.getElementById('pplist').dataset.park).catch(() => {});
      }
    };
  }
  function noteSheet() {
    const sh = sheetShell(`<h4>Նշում</h4><div class="sub">${esc(CARD.name || '')}</div><textarea class="pp-note" id="ppn" rows="4" placeholder="Ինչ պետք է հիշել այս մարդու մասին"></textarea>
      <div class="pp-err" id="pperr"></div><button type="button" class="wa-sh-b" id="ppsave">Պահել</button><button type="button" class="wa-sh-b gray" id="ppx">Փակել</button>`);
    setTimeout(() => document.getElementById('ppn').focus(), 50);
    sh.onclick = async (e) => {
      if (e.target === sh || e.target.id === 'ppx') return closeSheet();
      if (e.target.id === 'ppsave') {
        const t = document.getElementById('ppn').value.trim(); if (!t) return;
        e.target.disabled = true;
        const r = await sb.rpc('people_note', { p_park: CARD.park, p_id: CARD.id, p_text: t });
        if (r.error) { e.target.disabled = false; document.getElementById('pperr').textContent = 'Չստացվեց՝ ' + r.error.message; return; }
        closeSheet(); reloadCard();
      }
    };
  }
  function planSheet() {
    const sh = sheetShell(`<h4>Երբ զանգել</h4><div class="sub">${esc(CARD.name || '')}</div><div class="pp-next">${NEXT.filter(([k]) => k !== 'auto').map(([k, l]) => `<button type="button" class="wa-chip" data-n="${k}">${k === 'none' ? 'Հանել պլանից' : l}</button>`).join('')}</div>
      <button type="button" class="wa-sh-b gray" id="ppx">Փակել</button>`);
    sh.onclick = async (e) => {
      if (e.target === sh || e.target.id === 'ppx') return closeSheet();
      const n = e.target.closest('[data-n]');
      if (n) { n.disabled = true; const r = await sb.rpc('people_plan_set', { p_park: CARD.park, p_id: CARD.id, p_next: n.dataset.n }); if (r.error) { alert('Չստացվեց՝ ' + r.error.message); n.disabled = false; return; } closeSheet(); countsAt = 0; reloadCard(); }
    };
  }
  let toastT = 0;
  function toast(t) {
    clearTimeout(toastT); const o = document.getElementById('pptoast'); if (o) o.remove();
    app.insertAdjacentHTML('beforeend', `<div class="wq-toast" id="pptoast" role="status"><span>${esc(t)}</span></div>`);
    toastT = setTimeout(() => { const e = document.getElementById('pptoast'); if (e) e.remove(); }, 3500);
  }
  // հավելվածը փակվել էր զանգի ընթացքում → հաջորդ բացելիս հարցնում ենք
  function resumePending() {
    try { const p = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (p && p.id && Date.now() - p.t0 < 6 * 3600e3) { pending = p; if (!p.away) p.away = Math.min(Date.now() - p.t0, 3600e3); outcomeSheet(p); } else localStorage.removeItem(PKEY); } catch (e) {}
  }

  function init(o) { sb = o.sb; app = o.app; esc = o.esc; onTab = o.onTab; }
  return { init, tabbar, bindTabs, refreshCounts, showList, showCard, showFilter, resumePending, closeSheet };
})();
