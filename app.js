'use strict';
{
const $ = s => document.querySelector(s), view = $('#view'), tabs = $('#tabs');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Speicher ----------
const KEY = 'labas-litauisch';
const fresh = () => ({ xp: {}, cards: {}, own: [], done: {}, stories: {}, goal: 60, right: 0, wrong: 0, fact: 0 });
const valid = d => { const f = fresh(); return d && typeof d === 'object' && !Array.isArray(d) && Object.keys(f).every(k => !(k in d) || (typeof d[k] === typeof f[k] && d[k] !== null && Array.isArray(d[k]) === Array.isArray(f[k]))); };
let S = fresh();
try { const d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) S = { ...S, ...d }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const addXp = n => { S.xp[day()] = (S.xp[day()] || 0) + n; save(); };
const streak = () => { let n = 0, i = S.xp[day()] ? 0 : -1; while (S.xp[day(i)]) { n++; i--; } return n; };

// ---------- Wörter und Wiederholung ----------
const GAP = [0, 1, 3, 7, 14, 30, 60]; // Tage bis zur nächsten Wiederholung je Stufe
const lessonWords = l => l.words.map(([lt, de]) => ({ id: lt, lt, de }));
const base = LESSONS.flatMap(lessonWords);
const allWords = () => [...base, ...S.own];
const known = () => allWords().filter(w => S.cards[w.id]);
const due = () => known().filter(w => S.cards[w.id].due <= day()).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
const grade = (id, ok, ses) => {
  ok ? S.right++ : S.wrong++;
  const c = S.cards[id] || { b: 0, due: day() };
  if (!ok) { c.b = Math.max(0, Math.min(c.b, 2) - 1); c.due = day(); ses.failed.add(id); }
  else if (!ses.failed.has(id) && !ses.graded.has(id) && c.due <= day()) { c.b = Math.min(c.b + 1, 6); c.due = day(GAP[c.b]); }
  ses.graded.add(id); S.cards[id] = c; save();
};

// ---------- Vorlesen ----------
let voice = null;
const synth = window.speechSynthesis;
const findVoice = () => { voice = synth?.getVoices().find(v => /^lt/i.test(v.lang)) || null; };
findVoice(); synth?.addEventListener?.('voiceschanged', findVoice);
const speak = t => { if (!synth) return; findVoice(); synth.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'lt-LT'; if (voice) u.voice = voice; u.rate = .85; synth.speak(u); };
const sayBtn = t => voice ? `<button class="say" data-say="${esc(t)}" aria-label="Vorlesen"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg></button>` : '<span></span>';
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

// ---------- Bilder ----------
// Webmuster nach Art litauischer Schärpen (juostos), für jede Lektion ein eigenes
const motif = (seed, x0, y0, px, col) => { let r = seed * 7919 + 13, o = ''; const on = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { r = (r * 1103515245 + 12345) % 2147483648; on.push(x + y === 3 || (r >> 12) % 5 < 2); }
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (on[Math.min(y, 6 - y) * 4 + Math.min(x, 6 - x)]) o += `<rect x="${x0 + x * px}" y="${y0 + y * px}" width="${px + .1}" height="${px + .1}" fill="${col}"/>`; return o; };
const sash = (i, on = true) => `<svg class="sash" viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" fill="${on ? '#c2203a' : '#0d5563'}"/>${motif(i + 1, 7, 7, 6, '#f1dcae')}</svg>`;
const band = i => { let o = ''; for (let k = 0; k < 14; k++) o += motif(i + 1 + (k % 2) * 40, 4 + k * 64, 4, 8, '#f1dcae'); return `<svg viewBox="0 0 640 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="64" fill="#c2203a"/>${o}</svg>`; };
const scene = `<svg class="scene" viewBox="0 0 400 170" role="img" aria-label="Dünen der Kurischen Nehrung mit Kurenkahn"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d5563"/><stop offset="1" stop-color="#4f9a9c"/></linearGradient></defs>
<rect width="400" height="110" fill="url(#g)"/><circle cx="292" cy="68" r="30" fill="#f6e7bf"/><rect y="98" width="400" height="72" fill="#2a7a83"/><path d="M262 106h60M270 114h44M279 122h26" stroke="#f6e7bf" stroke-width="3" stroke-linecap="round"/>
<path d="M96 108h66l-9 13h-48z" fill="#08303a"/><path d="M128 106V46" stroke="#08303a" stroke-width="3"/><path d="M131 52q31 22 27 50h-27z" fill="#c2203a"/><path d="M125 60q-20 20-24 42h24z" fill="#f1dcae"/><path d="M128 46l16-5v9z" fill="#c2203a"/>
<path d="M0 142q70-34 150-12t250-34v74H0z" fill="#e2c283"/><path d="M150 130q100 26 250-34v74H210q-20-26-60-40z" fill="#f1dcae"/><path d="M0 160q90-20 200 0t200-8v18H0z" fill="#cfa862"/>
<path d="M32 142l-5-20M35 142l1-26M38 142l8-19M352 116l-5-20M355 115l2-24M358 114l8-17" stroke="#3f6b45" stroke-width="2.5" stroke-linecap="round"/></svg>`;

// ---------- Bereiche ----------
const TABS = [
  ['home', 'Lernen', '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'],
  ['stories', 'Geschichten', '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>'],
  ['words', 'Wörter', '<path d="M4 6h16M4 12h16M4 18h10"/>'],
  ['progress', 'Fortschritt', '<path d="M5 20v-7M12 20V4M19 20v-11"/>']];
let tab = 'home', offline = false;
const show = t => { tab = t; tabs.hidden = false; tabs.innerHTML = TABS.map(([k, n, i]) => `<button data-tab="${k}" ${k === t ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${n}</button>`).join(''); PAGES[t](); scrollTo(0, 0); };
tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };

// Der Zurück-Schritt führt aus Übung oder Geschichte zur Übersicht
const enter = () => { tabs.hidden = true; if (!history.state?.in) history.pushState({ in: 1 }, ''); };
const leave = () => { history.state?.in ? history.back() : show(tab); };
addEventListener('popstate', () => show(tab));

const PAGES = {
  home() {
    const d = due().length, xp = S.xp[day()] || 0, next = LESSONS.find(l => !S.done[l.id]), n = streak();
    view.innerHTML = `<header class="hero"><h1>${n || xp ? 'Labas! Schön, dass du da bist' : 'Labas! Lern Litauisch'}</h1>
      <div class="stats"><div><b>${n}</b><span>${n === 1 ? 'Tag' : 'Tage'} in Folge</span></div><div><b>${xp} / ${S.goal}</b><span>Punkte heute</span></div><div><b>${known().length}</b><span>Wörter</span></div></div>${scene}</header>
      <div class="pad">${d ? `<button class="big" id="rev">${d} ${d === 1 ? 'Wort' : 'Wörter'} wiederholen</button>` : ''}
      ${next ? `<button class="big ${d ? 'ghost' : ''}" id="next">Lektion starten: ${next.title}</button>` : ''}
      ${!d && known().length ? '<button class="big ghost" id="free">Frei üben</button>' : ''}
      <section><h2>Lektionen</h2>${LESSONS.map((l, i) => `<button class="lesson" data-l="${i}">${sash(i, !!S.done[l.id])}<span><b>${l.title}</b><small lang="lt">${l.lt}</small></span><span class="chip">${S.done[l.id] ? 'Geschafft' : l.words.length + ' Wörter'}</span></button>`).join('')}</section></div>`;
    $('#rev')?.addEventListener('click', () => startReview(due().slice(0, 15)));
    $('#free')?.addEventListener('click', () => startReview(shuffle(known()).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b).slice(0, 12)));
    $('#next')?.addEventListener('click', () => startLesson(LESSONS.indexOf(next)));
    view.querySelectorAll('[data-l]').forEach(b => b.onclick = () => startLesson(+b.dataset.l));
  },
  stories() {
    const n = LESSONS.filter(l => S.stories[l.id]).length;
    view.innerHTML = `<div class="head"><h1>Litauens Geschichte</h1><p class="mute">${n} von ${LESSONS.length} gelesen. Nach jeder Lektion wartet eine neue, lesen kannst du sie auch jetzt schon.</p></div>
      <div class="pad">${LESSONS.map((l, i) => `<button class="lesson" data-s="${i}">${sash(i, !!S.stories[l.id])}<span><b>${l.story.title}</b><small>${l.story.year}</small></span><span class="chip">${S.stories[l.id] ? 'Gelesen' : ''}</span></button>`).join('')}
      <section><h2>Schon gewusst?</h2><ul class="tip" style="margin-top:12px">${FACTS.map(f => `<li>${f}</li>`).join('')}</ul></section></div>`;
    view.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { enter(); story(+b.dataset.s, leave); });
  },
  words() {
    view.innerHTML = `<div class="head"><h1>Wörter</h1></div><div class="pad" style="padding-top:8px"><input id="q" type="search" placeholder="Deutsch oder Litauisch suchen" aria-label="Wörter suchen" autocomplete="off">
      <details><summary>Eigenes Wort hinzufügen</summary><form id="add"><label for="nl">Litauisch</label><input id="nl" lang="lt" autocapitalize="off" autocorrect="off" autocomplete="off" required>
      <label for="nd">Deutsch</label><input id="nd" autocomplete="off" required><p id="msg" class="mute" role="status" style="margin:8px 0"></p><button class="big">Speichern</button></form></details><div id="list"></div></div>`;
    const level = w => { const c = S.cards[w.id]; return !c ? 'neu' : c.b < 2 ? 'am Lernen' : c.b < 4 ? 'gefestigt' : 'sicher'; };
    const list = () => { const q = plain($('#q').value); const r = allWords().filter(w => plain(w.lt).includes(q) || plain(w.de).includes(q));
      $('#list').innerHTML = r.map(w => `<div class="row"><span><b lang="lt">${esc(w.lt)}</b><small class="mute">${esc(w.de)}</small></span><span class="mute">${level(w)}${w.own ? ` <button data-del="${esc(w.id)}" class="chip">Löschen</button>` : ''}</span>${sayBtn(w.lt)}</div>`).join('') || '<p class="pad mute">Kein Wort gefunden.</p>'; };
    $('#q').oninput = list; list();
    $('#list').onclick = e => { const b = e.target.closest('[data-del]'); if (!b) return; if (b.dataset.sure) { S.own = S.own.filter(w => w.id !== b.dataset.del); delete S.cards[b.dataset.del]; save(); list(); } else { b.dataset.sure = 1; b.textContent = 'Wirklich?'; } };
    $('#add').onsubmit = e => { e.preventDefault(); const lt = $('#nl').value.trim(), de = $('#nd').value.trim(); if (!lt || !de) return;
      if (allWords().some(w => w.lt.toLowerCase() === lt.toLowerCase())) { $('#msg').textContent = `„${lt}“ gibt es schon.`; return; }
      const id = 'own-' + Date.now(); S.own.push({ id, lt, de, own: true }); S.cards[id] = { b: 0, due: day() }; save(); e.target.reset(); $('#msg').textContent = `„${lt}“ gespeichert. Es kommt in der nächsten Wiederholung dran.`; list(); };
  },
  progress() {
    const k = known(), lv = [['Am Lernen', c => c.b < 2], ['Gefestigt', c => c.b >= 2 && c.b < 4], ['Sicher', c => c.b >= 4]].map(([n, f]) => [n, k.filter(w => f(S.cards[w.id])).length]);
    const week = [...Array(7)].map((_, i) => { const o = i - 6, d = new Date(); d.setDate(d.getDate() + o); return [['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()], S.xp[day(o)] || 0]; }), max = Math.max(S.goal, ...week.map(w => w[1]));
    const xp = S.xp[day()] || 0, tot = S.right + S.wrong, sum = Object.values(S.xp).reduce((a, b) => a + b, 0), ld = LESSONS.filter(l => S.done[l.id]).length;
    view.innerHTML = `<div class="head"><h1>Dein Fortschritt</h1></div><div class="pad" style="padding-top:8px">
      <p>${xp >= S.goal ? 'Tagesziel erreicht. Puiku!' : `Noch ${S.goal - xp} Punkte bis zum Tagesziel`}</p><div class="bar"><i style="width:${Math.min(100, xp / S.goal * 100)}%"></i></div>
      <div class="nums"><div><b>${streak()}</b><span class="mute">Tage in Folge</span></div><div><b>${ld} / ${LESSONS.length}</b><span class="mute">Lektionen geschafft</span></div><div><b>${sum}</b><span class="mute">Punkte insgesamt</span></div><div><b>${tot ? Math.round(S.right / tot * 100) + ' %' : '–'}</b><span class="mute">richtig beantwortet</span></div></div>
      <section><h2>Diese Woche</h2><div class="week">${week.map(([n, v], i) => `<div class="${i === 6 ? 't' : ''}"><em style="font-style:normal">${v || ''}</em><span><i style="height:${v / max * 100}%"></i></span>${n}</div>`).join('')}</div></section>
      <section><h2>Dein Wortschatz</h2>${lv.map(([n, v]) => `<div class="box"><span>${n}</span><div class="bar"><i style="width:${k.length ? v / k.length * 100 : 0}%"></i></div><b>${v}</b></div>`).join('')}<p class="mute">${k.length} von ${allWords().length} Wörtern begonnen</p></section>
      <section><h2>Letzte acht Wochen</h2><div class="cal" role="img" aria-label="Lerntage der letzten acht Wochen">${[...Array(56)].map((_, i) => { const v = S.xp[day(i - 55)] || 0; return `<i style="${v ? `background:var(--act);opacity:${v >= S.goal ? 1 : .5}` : ''}"></i>`; }).join('')}</div><p class="mute">Kräftig heißt: Tagesziel erreicht.</p></section>
      <section><h2>Einstellungen</h2><label for="goal">Tagesziel</label><select id="goal">${[30, 60, 100, 150].map(g => `<option value="${g}" ${g === S.goal ? 'selected' : ''}>${g} Punkte</option>`).join('')}</select>
      <p style="margin-top:16px"><b>Offline:</b> ${offline ? 'bereit, die App startet auch im Flugmodus.' : 'noch nicht bereit. Öffne die App einmal mit Internet.'}</p>
      <p><b>Vorlesen:</b> ${voice ? 'litauische Stimme gefunden.' : 'keine litauische Stimme gefunden. Auf dem iPhone kannst du in den Einstellungen unter Bedienungshilfen bei den Vorlese-Stimmen nach Litauisch suchen.'}</p>
      <details><summary>Fortschritt sichern oder übertragen</summary><p class="mute">Kopiere den Text und bewahre ihn auf, z. B. in den Notizen. Zum Wiederherstellen einfügen und laden. Das ersetzt den Stand auf diesem Gerät.</p><textarea id="bak" rows="4" aria-label="Sicherung">${esc(JSON.stringify(S))}</textarea><p id="bmsg" class="mute" role="status"></p><button class="big" id="cp">Kopieren</button><button class="big ghost" id="ld">Eingefügten Stand laden</button></details></section></div>`;
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); show('progress'); };
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); $('#bmsg').textContent = 'Kopiert.'; } catch { $('#bak').select(); $('#bmsg').textContent = 'Text ist markiert, bitte von Hand kopieren.'; } };
    $('#ld').onclick = () => { try { const d = JSON.parse($('#bak').value); if (!valid(d) || !d.cards || !d.xp) throw 0; S = { ...fresh(), ...d }; save(); show('progress'); } catch { $('#bmsg').textContent = 'Das ist keine gültige Sicherung. Es wurde nichts geändert.'; } };
  }
};

// ---------- Geschichte ----------
const story = (i, done) => {
  const l = LESSONS[i], s = l.story;
  view.innerHTML = `<article class="story"><header class="cover"><button id="x" aria-label="Schließen" style="font-size:28px;width:44px">×</button>${band(i)}<div class="year">${s.year}</div><h1>${s.title}</h1></header>
    <div class="pad"><div class="txt">${s.text.map(t => `<p>${t}</p>`).join('')}</div><section><h3 style="margin-bottom:12px">${s.q}</h3><div id="qa">${shuffle(s.a).map(a => `<button class="opt">${a}</button>`).join('')}</div><button class="big" id="go" hidden>Weiter</button></section></div></article>`;
  scrollTo(0, 0); $('#x').onclick = leave; $('#go').onclick = done;
  $('#qa').onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    if (b.textContent === s.a[0]) { b.classList.add('ok'); view.querySelectorAll('.opt').forEach(o => o.disabled = true); if (!S.stories[l.id]) { S.stories[l.id] = day(); addXp(10); } $('#go').hidden = false; $('#go').scrollIntoView({ block: 'end' }); }
    else { b.classList.add('no'); b.disabled = true; } };
};

// ---------- Übungen ----------
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,!?„“"'’]/g, '').replace(/\s+/g, ' ').trim();
const strict = s => s.normalize('NFC').toLowerCase().replace(/[.,!?„“"'’]/g, '').replace(/\s+/g, ' ').trim();
const others = (w, key) => { const l = LESSONS.find(l => l.words.some(x => x[0] === w.id)), near = l ? lessonWords(l) : [], out = [];
  for (const x of [...shuffle(near), ...shuffle(base)]) { if (out.length === 3) break; if (x.id !== w.id && x[key] !== w[key] && !out.includes(x[key])) out.push(x[key]); } return out; };

const startLesson = i => {
  const l = LESSONS[i], w = lessonWords(l), q = [];
  for (let k = 0; k < w.length; k += 5) { const c = w.slice(k, k + 5); q.push({ t: 'new', words: c }, ...shuffle(c).map(x => ({ t: 'pick', w: x, dir: 'lt' }))); }
  q.push({ t: 'tip', tip: l.tip }, ...shuffle(w).slice(0, 6).map((x, n) => ({ t: n % 2 ? 'type' : 'pick', w: x, dir: 'de' })), ...l.sentences.map(s => ({ t: 'build', s })));
  run(q, ses => { S.done[l.id] ||= day(); addXp(20); story(i, () => finish(ses, `„${l.title}“ geschafft`)); });
};
const startReview = words => run(shuffle(words).map(w => { const b = S.cards[w.id].b; return b < 1 ? { t: 'pick', w, dir: 'lt' } : b < 2 ? { t: 'pick', w, dir: 'de' } : { t: 'type', w }; }), ses => finish(ses, 'Wiederholung geschafft', true));

const finish = (ses, title, fact) => {
  const f = FACTS[S.fact % FACTS.length]; if (fact) { S.fact++; save(); }
  view.innerHTML = `<div class="ses"><div class="body"><h1 style="margin-top:24px">${title}</h1><div class="nums"><div><b>${ses.ok}</b><span class="mute">auf Anhieb richtig</span></div><div><b>${(S.xp[day()] || 0) - ses.xp0}</b><span class="mute">Punkte gesammelt</span></div><div><b>${streak()}</b><span class="mute">${streak() === 1 ? 'Tag' : 'Tage'} in Folge</span></div><div><b>${S.xp[day()] || 0} / ${S.goal}</b><span class="mute">Tagesziel</span></div></div>
    ${fact ? `<h3 style="margin-bottom:10px">Schon gewusst?</h3><p class="tip">${f}</p>` : ''}</div><div class="foot"><button class="big" id="go">Fertig</button></div></div>`;
  scrollTo(0, 0); $('#go').onclick = leave;
};

const run = (q, end) => {
  if (!q.length) return;
  enter();
  const ses = { failed: new Set(), graded: new Set(), ok: 0, xp0: S.xp[day()] || 0 }; let i = 0;
  const frame = (body, foot) => { view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Übung beenden">×</button><div class="bar" role="progressbar" aria-valuenow="${i}" aria-valuemax="${q.length}" aria-label="Fortschritt der Übung"><i style="width:${i / q.length * 100}%"></i></div></div><div class="body">${body}</div><div class="foot">${foot}</div></div>`; $('#x').onclick = leave; scrollTo(0, 0); };
  const next = () => { i++; i < q.length ? step() : end(ses); };
  const result = (ok, answer, note = '') => { const it = q[i];
    if (it.w) grade(it.w.id, ok, ses); else { ok ? S.right++ : S.wrong++; save(); }
    if (ok) { addXp(2); if (!it.again) ses.ok++; } else q.push({ ...it, again: true });
    $('.foot').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Teisingai! Richtig.' : 'Noch nicht. Richtig ist:'}</b>${ok ? note : `<span>${esc(answer)}</span>`}</div><button class="big" id="go">Weiter</button>`;
    $('#go').onclick = next; $('#go').focus({ preventScroll: true }); $('.foot').scrollIntoView({ block: 'end' }); };
  const step = () => { const it = q[i], w = it.w;
    if (it.t === 'new') { frame(`<h2 style="margin-bottom:16px">Neue Wörter</h2>${it.words.map(x => `<div class="new"><span><b lang="lt">${esc(x.lt)}</b>${esc(x.de)}</span>${sayBtn(x.lt)}</div>`).join('')}`, '<button class="big" id="go">Weiter</button>'); $('#go').onclick = next; }
    if (it.t === 'tip') { frame(`<h2 style="margin-bottom:16px">${it.tip.title}</h2><ul class="tip">${it.tip.text.map(t => `<li>${t}</li>`).join('')}</ul>`, '<button class="big" id="go">Verstanden</button>'); $('#go').onclick = next; }
    if (it.t === 'pick') { const from = it.dir, to = from === 'lt' ? 'de' : 'lt';
      frame(`<div class="mute">${from === 'lt' ? 'Was bedeutet das?' : 'Wie heißt das auf Litauisch?'}</div><div class="word">${esc(w[from])} ${from === 'lt' ? sayBtn(w.lt) : ''}</div><div id="o">${shuffle([w[to], ...others(w, to)]).map(o => `<button class="opt" lang="${to}">${esc(o)}</button>`).join('')}</div>`, '');
      $('#o').onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const ok = b.textContent === w[to]; view.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.textContent === w[to]) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); if (to === 'lt' && voice) speak(w.lt); result(ok, w[to]); }; }
    if (it.t === 'type') {
      frame(`<div class="mute">Schreib es auf Litauisch</div><div class="word">${esc(w.de)}</div><form id="f"><input id="a" lang="lt" aria-label="Deine Antwort" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="done"><div class="keys">${[...'ąčęėįšųūž'].map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div><button class="big" style="margin-top:14px">Prüfen</button></form>`, '');
      const a = $('#a'); a.focus({ preventScroll: true });
      $('.keys').onpointerdown = e => e.preventDefault();
      $('.keys').onclick = e => { const c = e.target.dataset.c; if (c) { a.setRangeText(c, a.selectionStart, a.selectionEnd, 'end'); a.focus(); } };
      $('#f').onsubmit = e => { e.preventDefault(); if (!a.value.trim()) return; const ok = plain(a.value) === plain(w.lt), exact = strict(a.value) === strict(w.lt); a.blur(); a.disabled = true; $('.keys').remove(); $('#f .big').remove(); if (voice) speak(w.lt); result(ok, w.lt, exact ? '' : `<span>Achte auf die Sonderzeichen: <strong>${esc(w.lt)}</strong></span>`); }; }
    if (it.t === 'build') { const [lt, de] = it.s, words = lt.split(' '), pool = shuffle(words.map((x, n) => ({ x, n }))); let put = [];
      frame(`<div class="mute">Bilde den Satz auf Litauisch</div><div class="word" style="font-size:26px">${de}</div><div class="tiles line" id="p"></div><div class="tiles" id="r"></div>`, '<button class="big" id="ck" disabled>Prüfen</button>');
      const draw = () => { const b = o => `<button data-n="${o.n}" lang="lt">${o.x}</button>`; $('#p').innerHTML = put.map(b).join(''); $('#r').innerHTML = pool.filter(o => !put.includes(o)).map(b).join(''); $('#ck').disabled = put.length < words.length; };
      $('#r').onclick = e => { const n = e.target.dataset.n; if (n) { put.push(pool.find(o => o.n === +n)); draw(); } };
      $('#p').onclick = e => { const n = e.target.dataset.n; if (n) { put = put.filter(o => o.n !== +n); draw(); } };
      $('#ck').onclick = () => { const ok = put.map(o => o.x).join(' ') === lt; $('#p').onclick = null; $('#r').onclick = null; if (voice) speak(lt); result(ok, lt); }; draw(); }
  };
  step();
};

// ---------- Offline ----------
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.ready.then(() => { offline = true; if (tab === 'progress' && !tabs.hidden) show(tab); });
}
navigator.storage?.persist?.().catch(() => {});
if (history.state?.in) history.replaceState(null, '');
show('home');
}
