'use strict';
{
const $ = s => document.querySelector(s), view = $('#view'), tabs = $('#tabs');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Speicher ----------
const KEY = 'labas-litauisch';
const fresh = () => ({ xp: {}, cards: {}, own: [], done: {}, stories: {}, goal: 60, right: 0, wrong: 0, fact: 0, gram: {}, texts: {}, today: {}, geo: {}, drill: {}, sound: true, topics: {}, phr: {}, lang: 'de', tok: -1, tokd: {}, seen: 0, got: {}, cnt: {}, look: {}, time: {}, hrs: {}, sesBest: 0, sesDay: '', sesCur: 0, sesAt: 0, map: {}, ziel: '2027-01-10', stSeen: '', lvd: {}, wst: {}, sst: {}, tst: {}, skr: {}, log: {}, kurse: [], tests: [], dly: '', mig: 0 });
const valid = d => { const f = fresh(); return d && typeof d === 'object' && !Array.isArray(d) && Object.keys(f).every(k => !(k in d) || (typeof d[k] === typeof f[k] && d[k] !== null && Array.isArray(d[k]) === Array.isArray(f[k]))); };
let S = fresh();
try { const d = JSON.parse(localStorage.getItem(KEY)); if (valid(d)) S = { ...S, ...d }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
const day = (off = 0) => { const d = new Date(); d.setDate(d.getDate() + off); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const addXp = n => { S.xp[day()] = (S.xp[day()] || 0) + n; save(); };
const streak = () => { let n = 0, i = S.xp[day()] ? 0 : -1; while (S.xp[day(i)]) { n++; i--; } return n; };

// ---------- Tokens und Stationen ----------
const r1 = n => Math.round(n * 10) / 10, num = n => Math.floor(n).toLocaleString('de-DE'), mal = n => '×' + String(n).replace('.', ',');
const serie = () => streak() + (S.xp[day()] ? 0 : 1), bonus = () => BONUS.filter(b => serie() >= b[0]).pop()[1];
const give = n => { const d = day(); S.tok = r1(S.tok + n); S.tokd[d] = r1((S.tokd[d] || 0) + n); save(); };
const count = (k, d = day()) => { const c = S.cnt[d] ||= {}; c[k] = (c[k] || 0) + 1; };
let toastT = 0; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.toggle('low', !!$('.geo.ses')); e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };
// Jeder Inhalt zählt einmal am Tag; beim ersten Mal voll, bei späteren Wiederholungen zu einem Drittel
const gain = (id, base, first) => { const d = day(); if (S.got.d !== d) S.got = { d, k: {} }; if (S.got.k[id]) return false; S.got.k[id] = 1; if (!S.xp[d]) addXp(2);
  const n = Math.round(base * bonus() / (first ? 1 : 3)); give(n); toast(`+${n} Tokens${bonus() > 1 ? `, Serienbonus ${mal(bonus())}` : ''}`); return true; };
const stage = () => STAGES.filter(s => S.tok >= s[3]).length - 1;
const open_ = (k, v) => !v || LOOKS.findIndex(l => l[0] === k && l[1] === v) < stage() && LOOKS.some(l => l[0] === k && l[1] === v);
const look = k => open_(k, S.look[k]) ? S.look[k] || '' : '';
const dress = () => { const h = document.documentElement; h.dataset.farbe = look('farbe'); h.dataset.stein = look('stein'); $('meta[name=theme-color]').content = getComputedStyle(h).getPropertyValue('--sea').trim(); };

// ---------- Nutzungszeit ----------
// Gezählt wird nur, wenn die App sichtbar ist und in den letzten drei Minuten etwas passiert ist oder Ton läuft. Fünf Minuten Pause beenden eine Sitzung.
let tLast = Date.now(), tTouch = Date.now();
const tick = () => { const now = Date.now(), s = Math.min((now - tLast) / 1000, 20); tLast = now; if (s <= 0 || (now - tTouch > 18e4 && player.paused)) return;
  const d = day(), h = new Date().getHours(); S.time[d] = r1((S.time[d] || 0) + s); S.hrs[h] = r1((S.hrs[h] || 0) + s);
  if (Math.abs(now - S.sesAt) > 3e5) S.sesCur = 0; S.sesCur = r1(S.sesCur + s); S.sesAt = now; if (S.sesCur > S.sesBest) { S.sesBest = S.sesCur; S.sesDay = d; } save(); };
setInterval(() => { if (!document.hidden) tick(); }, 10000);
document.addEventListener('visibilitychange', () => { if (document.hidden) tick(); else tLast = tTouch = Date.now(); });
['pointerdown', 'keydown', 'scroll'].forEach(e => addEventListener(e, () => { tTouch = Date.now(); }, { passive: true, capture: true }));

// ---------- Wörter und Wiederholung ----------
const GAP = [0, 1, 3, 7, 14, 30, 60]; // Tage bis zur nächsten Wiederholung je Stufe
const lessonWords = l => l.words.map(([lt, de]) => ({ id: lt, lt, de }));
const have = new Set(LESSONS.flatMap(l => l.words.map(w => w[0])));
// Wortpakete: was schon in einer Lektion oder einem früheren Paket steht, kommt nicht doppelt vor
PACKS.forEach(p => { p.words = p.words.filter(([lt]) => !have.has(lt) && have.add(lt)).map(([lt, de, f]) => ({ id: lt, lt, de, f })); });
const base = [...LESSONS.flatMap(lessonWords), ...PACKS.flatMap(p => p.words)];
const WL = new Map([...LESSONS.flatMap(l => l.words.map(w => [w[0], LVN[l.level]])), ...PACKS.flatMap(p => p.words.map(w => [w.id, LVN[p.level]]))]);
// Einmalig: Was vor der Einführung der Tokens geschafft wurde, zählt nachträglich (ohne Serienbonus)
let retro = false;
const settle = () => { if (S.tok >= 0) return; let t = 0; const logs = [S.topics, S.geo, S.today, S.stories];
  LESSONS.forEach(l => { if (S.done[l.id]) t += TOK.lesson[LVN[l.level]]; }); GRAMMAR.forEach(g => { if (S.gram[g.id]) t += TOK.gram[LVN[g.level]]; });
  Object.keys(S.cards).forEach(id => { t += TOK.word[WL.get(id) || 0] + 3; }); PHRASES.forEach(p => { if (S.phr[p.id]) t += TOK.phr; }); TALKS.forEach(p => { if (S.phr[p.id]) t += TOK.talk; });
  TEXTS.forEach(x => { if (S.texts[x.id]) { t += TOK[x.kind][LVN[x.level]]; if (x.kind === 'listen') count('h', S.texts[x.id]); } }); logs.forEach(o => Object.values(o).forEach(d => { t += TOK.art; count('a', d); }));
  S.tok = t; retro = t > 0; save(); };
settle();
const GS = 'Gertrūda Surprise';
const days = n => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;
const allWords = () => [...base, ...S.own];
const known = () => allWords().filter(w => S.cards[w.id]);
const due = () => known().filter(w => S.cards[w.id].due <= day()).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
const grade = (id, ok, ses) => {
  ok ? S.right++ : S.wrong++;
  if (!S.cards[id]) { count('w'); give(TOK.word[WL.get(id) || 0] * bonus()); }
  const c = S.cards[id] || { b: 0, due: day() };
  if (!ok) { c.b = Math.max(0, Math.min(c.b, 2) - 1); c.due = day(); ses.failed.add(id); }
  else if (!ses.failed.has(id) && !ses.graded.has(id) && c.due <= day()) { c.b = Math.min(c.b + 1, 6); c.due = day(GAP[c.b]); }
  ses.graded.add(id); S.cards[id] = c; save();
};

// ---------- Vorlesen ----------
// Alle Aufnahmen stecken in audio-N.bin, audio.json nennt je Text: Paket, Anfang, Länge
let clips = null, packs = [], url = '', run_ = 0, voice = null;
const player = new Audio(), synth = window.speechSynthesis;
const loadAudio = async () => { try { const get = async f => { const r = await fetch(f); if (!r.ok) throw 0; return r; };
  const ix = await (await get('audio.json')).json(); packs = await Promise.all(ix.packs.map(async f => (await get(f)).arrayBuffer())); clips = ix.clips; if (!tabs.hidden) show(tab, true); } catch {} };
const findVoice = () => { voice = synth?.getVoices().find(v => /^lt/i.test(v.lang)) || null; };
findVoice(); synth?.addEventListener?.('voiceschanged', findVoice);
// Langsam: gilt für alles, was auf der offenen Seite abgespielt wird, auch mitten im Satz
const SLOW = .65; let slow = false;
const tempo = () => { player.preservesPitch = player.webkitPreservesPitch = true; player.defaultPlaybackRate = player.playbackRate = slow ? SLOW : 1; };
['loadedmetadata', 'play', 'playing'].forEach(e => player.addEventListener(e, tempo)); // iPhones setzen das Tempo beim Laden zurück
const slowBox = () => `<label class="check"><input type="checkbox" data-slow ${slow ? 'checked' : ''}> Langsam</label>`;
document.addEventListener('change', e => { if (e.target.matches?.('[data-slow]')) { slow = e.target.checked; tempo(); } });
const canSay = t => !!(clips?.[t] || voice);
const hush = () => { run_++; player.pause(); player.onended = null; synth?.cancel(); };
const speak = (t, done) => { hush(); const me = run_, c = clips?.[t];
  if (c) { URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([packs[c[0]].slice(c[1], c[1] + c[2])], { type: 'audio/aac' })); player.src = url; tempo(); player.onended = () => me === run_ && done?.(); player.play().catch(() => {}); }
  else if (voice) { const u = new SpeechSynthesisUtterance(t); u.lang = 'lt-LT'; u.voice = voice; u.rate = slow ? .55 : .85; u.onend = () => me === run_ && done?.(); synth.speak(u); } };
const speakAll = (list, mark, i = 0) => { if (i >= list.length) return mark(-1); mark(i); speak(list[i], () => { const me = run_; setTimeout(() => me === run_ && speakAll(list, mark, i + 1), slow ? 1100 : 350); }); };
// Bilder stecken ebenso in images-N.bin, images.json nennt Paket, Anfang, Länge und Herkunft
let pics = null, picPacks = []; const picUrl = {};
const loadPics = async () => { try { const get = async f => { const r = await fetch(f); if (!r.ok) throw 0; return r; }; const ix = await (await get('images.json')).json(); picPacks = await Promise.all(ix.packs.map(async f => (await get(f)).blob())); pics = ix.img; fillPics(); } catch {} };
const picSrc = k => picUrl[k] ||= URL.createObjectURL(picPacks[pics[k].at[0]].slice(pics[k].at[1], pics[k].at[1] + pics[k].at[2], 'image/jpeg'));
const fillPics = () => view.querySelectorAll('[data-pic]').forEach(e => { const p = pics?.[e.dataset.pic]; if (!p) { if (pics) e.remove(); return; } if (e.dataset.on) return; e.dataset.on = 1;
  const im = e.querySelector('img'); im.width = p.w; im.height = p.h; im.alt = p.alt; im.src = picSrc(e.dataset.pic); const c = e.querySelector('figcaption'); if (c) c.innerHTML = `${esc(p.alt)} <small>Foto: <a href="${esc(p.source)}" target="_blank" rel="noopener">${esc(p.author)}</a>, ${p.licenseUrl ? `<a href="${esc(p.licenseUrl)}" target="_blank" rel="noopener">${esc(p.license)}</a>` : esc(p.license)}, verkleinert</small>`; });
const pic = k => `<figure class="pic" data-pic="${k}"><img alt=""><figcaption></figcaption></figure>`;
const thumb = (k, alt) => k ? `<span class="thumb" data-pic="${k}"><img alt=""></span>` : alt;
// Schaubilder: bar = Balken, time = Zeitleiste
const fig = f => f.type === 'time' ? `<figure class="fig"><h3>${f.title}</h3><ol class="tl">${f.rows.map(([y, t]) => `<li><b>${y}</b><span>${t}</span></li>`).join('')}</ol></figure>`
  : `<figure class="fig"><h3>${f.title}</h3>${f.rows.map(([n, v, l]) => `<div class="hb"><span>${n}</span><i><u class="${v < 0 ? 'neg' : ''}" style="width:${Math.abs(v) / Math.max(...f.rows.map(r => Math.abs(r[1]))) * 100}%"></u></i><b>${l || String(v).replace('.', ',') + (f.unit || '')}</b></div>`).join('')}${f.note ? `<figcaption><small>${f.note}</small></figcaption>` : ''}</figure>`;
const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/></svg>';
const sayBtn = t => canSay(t) ? `<button class="say" data-say="${esc(t)}" aria-label="Anhören">${ICON}</button>` : '<span></span>';
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

// ---------- Bilder ----------
// Webmuster nach Art litauischer Schärpen (juostos), für jede Lektion ein eigenes
const motif = (seed, x0, y0, px, col) => { let r = seed * 7919 + 13, o = ''; const on = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { r = (r * 1103515245 + 12345) % 2147483648; on.push(x + y === 3 || (r >> 12) % 5 < 2); }
  for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (on[Math.min(y, 6 - y) * 4 + Math.min(x, 6 - x)]) o += `<rect x="${x0 + x * px}" y="${y0 + y * px}" width="${px + .1}" height="${px + .1}" fill="${col}"/>`; return o; };
const sash = (i, on = true, k = look('muster')) => `<svg class="sash" viewBox="0 0 56 56" aria-hidden="true"><rect width="56" height="56" style="fill:${SASH[k][on ? 0 : 1]}"/>${motif(i + 1, 7, 7, 6, SASH[k][2])}</svg>`;
const band = i => { const c = SASH[look('muster')]; let o = ''; for (let k = 0; k < 14; k++) o += motif(i + 1 + (k % 2) * 40, 4 + k * 64, 4, 8, c[2]); return `<svg viewBox="0 0 640 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="640" height="64" fill="${c[0]}"/>${o}</svg>`; };
const scene = `<svg class="scene" viewBox="0 0 400 170" role="img" aria-label="Dünen der Kurischen Nehrung mit Kurenkahn"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop style="stop-color:var(--sea)"/><stop offset="1" stop-color="#4f9a9c"/></linearGradient></defs>
<rect width="400" height="110" fill="url(#g)"/><circle cx="292" cy="68" r="30" fill="#f6e7bf"/><rect y="98" width="400" height="72" fill="#2a7a83"/><path d="M262 106h60M270 114h44M279 122h26" stroke="#f6e7bf" stroke-width="3" stroke-linecap="round"/>
<path d="M96 108h66l-9 13h-48z" fill="#08303a"/><path d="M128 106V46" stroke="#08303a" stroke-width="3"/><path d="M131 52q31 22 27 50h-27z" fill="#c2203a"/><path d="M125 60q-20 20-24 42h24z" fill="#f1dcae"/><path d="M128 46l16-5v9z" fill="#c2203a"/>
<path d="M0 142q70-34 150-12t250-34v74H0z" fill="#e2c283"/><path d="M150 130q100 26 250-34v74H210q-20-26-60-40z" fill="#f1dcae"/><path d="M0 160q90-20 200 0t200-8v18H0z" fill="#cfa862"/>
<path d="M32 142l-5-20M35 142l1-26M38 142l8-19M352 116l-5-20M355 115l2-24M358 114l8-17" stroke="#3f6b45" stroke-width="2.5" stroke-linecap="round"/></svg>`;

const MAP = `<svg class="map" viewBox="-14 -4 374 280" role="img" aria-label="Karte von Litauen mit Vilnius, Kaunas, Klaipėda, Šiauliai, Panevėžys und Nida"><path d="${LT_PATH}" fill="var(--sand)"/>${CITIES.map(([n, x, y, a]) => { const [px, py] = onMap(x, y), dx = a === 'start' ? 8 : a === 'end' ? -8 : 0; return `<circle cx="${px}" cy="${py}" r="${n === 'Vilnius' ? 5 : 3.5}" fill="#c2203a"/><text x="${px + dx}" y="${py + (dx ? 5 : -9)}" text-anchor="${a}">${n}</text>`; }).join('')}</svg>`;

// ---------- Bereiche ----------
const TABS = [
  ['home', 'Lernen', '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>'],
  ['grammar', 'Grammatik', '<path d="M5 4h11l3 3v13H5zM9 10h6M9 14h6"/>'],
  ['stories', 'Litauen', '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>'],
  ['words', 'Wörter', '<path d="M4 6h16M4 12h16M4 18h10"/>'],
  ['progress', 'Fortschritt', '<path d="M5 20v-7M12 20V4M19 20v-11"/>']];
const LEVELS = [['A1', 'Einstieg'], ['A2', 'Aufbau'], ['B1', 'Fortgeschritten']];
let tab = 'home', offline = false, update = false;
const show = (t, keep) => { if (!keep) { hush(); slow = false; } tab = t; tabs.hidden = false; tabs.innerHTML = TABS.map(([k, n, i]) => `<button data-tab="${k}" ${k === t ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${n}</button>`).join(''); PAGES[t](); fillPics(); if (!keep) scrollTo(0, 0); cheer(); };
tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); };

// Der Zurück-Schritt führt aus Übung oder Geschichte zur Übersicht
const enter = () => { tabs.hidden = true; if (!history.state?.in) history.pushState({ in: 1 }, ''); };
const leave = () => { history.state?.in ? history.back() : show(tab); };
addEventListener('popstate', () => show(tab));

// ---------- Reise, Sammlung, Kalender ----------
const trip = () => { const i = stage(), [n, , , a] = STAGES[i], nx = STAGES[i + 1], st = Math.floor((S.tok - a) / STAR), p = nx ? (S.tok - a) / (nx[3] - a) : (S.tok - a) % STAR / STAR, b = bonus();
  return `<button class="trip" id="trip"><span><b>Level ${i + 1}: <span lang="lt">${n}</span></b><small>${num(S.tok)} Tokens</small></span><span class="bar"><i style="width:${p * 100}%"></i></span><small>${nx ? `Noch ${num(Math.ceil(nx[3] - S.tok))} bis ${nx[0]}, dort wartet: ${LOOKS[i][2]}` : `Angekommen, die Reise ist geschafft! ${st ? `${some(st, 'Stern', 'Sterne')} gesammelt, nächster` : 'Erster Stern'} in ${num(Math.ceil(STAR - (S.tok - a) % STAR))} Tokens`}${b > 1 ? `. Serienbonus ${mal(b)}` : ''}</small></button>`; };
const prev = (k, v) => k === 'farbe' ? `<span class="prev f" data-farbe="${v}"><i></i><i></i><i></i><i></i></span>` : k === 'bild' ? `<span class="prev">${SCENES[v] || scene}</span>` : k === 'muster' ? `<span class="prev m">${sash(3, true, v)}${sash(8, false, v)}</span>` : `<span class="prev s" data-stein="${v}">${[7, 8, 9, 10].map((n, i) => `<span class="d ${i ? 'a' + i : ''}">${n}</span>`).join('')}</span>`;
const wear = (k, v) => { S.look[k] = v; save(); dress(); };
// Neue Station feiern, sobald man auf einer Übersicht ist
const cheer = () => { const st = stage(), u = $('#up'); if (st <= S.seen || u.open) return; const neu = LOOKS.slice(S.seen, st), [k, v, n] = neu.at(-1); for (let i = S.seen; i < st; i++) S.lvd[i + 1] ||= day(); S.seen = st; save();
  u.innerHTML = `${st === STAGES.length - 1 ? `<div class="reg" aria-hidden="true">${'<i></i>'.repeat(18)}</div>` : ''}<h2>${retro ? 'Du startest nicht bei null' : st === STAGES.length - 1 ? 'Du bist angekommen' : `Level ${st + 1} erreicht`}: <span lang="lt">${STAGES[st][0]}</span></h2>${legSvg(st)}<p class="mute" style="margin:0">${Math.round(legKm(st))} km weiter, seit Nida ${wayKm(st)} km</p>${prev(k, v)}<p>${retro ? `Alles, was du schon gelernt hast, zählt mit: ${num(S.tok)} Tokens. ` : ''}${neu.length > 1 ? `${neu.length} Designs sind freigeschaltet, zuletzt` : 'Freigeschaltet:'} <b>${n}</b> (${KINDS[k][0]}).</p><button class="big" id="up3">Etappe ansehen</button><button class="big ghost" id="up1">Design verwenden</button><button class="big ghost" id="up2">Später</button>`; retro = false;
  $('#up1').onclick = () => { wear(k, v); u.close(); if (!tabs.hidden) show(tab, true); }; $('#up3').onclick = () => { u.close(); enter(); legPage(st); }; $('#up2').onclick = () => u.close(); u.showModal(); };
const routeMap = () => { const st = stage(), P = STAGES.map(s => onMap(s[1], s[2]).map(n => Math.round(n))), line = a => a.map(p => p.join(' ')).join('L');
  return `<svg class="map" viewBox="-14 -4 374 280" role="img" aria-label="Deine Reise durch Litauen, Level ${st + 1} von ${STAGES.length}"><path d="${LT_PATH}" fill="var(--sand)"/><path class="route o" d="M${line(P)}"/>${st ? `<path class="route" d="M${line(P.slice(0, st + 1))}"/>` : ''}${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === st ? 7 : 4}" fill="${i <= st ? 'var(--red)' : 'var(--sand)'}" stroke="var(--sea)" stroke-width="1.5"/>`).join('')}<path d="M0-11l3.2 7.2 7.8.8-5.8 5.3 1.6 7.7L0 6.1-6.8 10l1.6-7.7L-11-3l7.8-.8z" transform="translate(${P.at(-1).join(' ')})" fill="${st === P.length - 1 ? 'var(--red)' : '#f0a62e'}" stroke="var(--sea)" stroke-width="1.5"/>${labels([...new Set([st, st + 1, P.length - 1])].filter(i => STAGES[i]).map(i => ({ lt: STAGES[i][0], lon: STAGES[i][1], lat: STAGES[i][2] })), 1.1, [-14, -4, 374, 280]).map(({ x, tx, ty, a }) => `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${a}">${x.lt}</text>`).join('')}</svg>`; };
// Der Weg als geschwungene Linie durch alle Stationen (Catmull-Rom), je Etappe ein Stück
const PT = STAGES.map(s => onMap(s[1], s[2])), legD = i => { const p = PT, a = p[i - 2] || p[i - 1], b = p[i - 1], c = p[i], d = p[i + 1] || c, f = n => n.toFixed(1), m = Math.hypot(c[0] - b[0], c[1] - b[1]) / 3, t = (u, v) => { const x = (v[0] - u[0]) / 6, y = (v[1] - u[1]) / 6, q = Math.min(1, m / (Math.hypot(x, y) || 1)); return [x * q, y * q]; }, [ax, ay] = t(a, c), [dx, dy] = t(b, d); return `C${f(b[0] + ax)} ${f(b[1] + ay)} ${f(c[0] - dx)} ${f(c[1] - dy)} ${f(c[0])} ${f(c[1])}`; };
const wayD = (a, b) => `M${PT[a].map(n => n.toFixed(1)).join(' ')}` + Array.from({ length: b - a }, (_, k) => legD(a + k + 1)).join('');
const legKm = i => { if (!i) return 0; const R = Math.PI / 180, [, o1, l1] = STAGES[i - 1], [, o2, l2] = STAGES[i], h = Math.sin((l2 - l1) * R / 2) ** 2 + Math.cos(l1 * R) * Math.cos(l2 * R) * Math.sin((o2 - o1) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
const wayKm = i => Math.round(STAGES.slice(1, i + 1).reduce((a, _, k) => a + legKm(k + 1), 0));
const placeOf = i => ORTE.find(o => o.lt === STAGES[i][0]);
const legSvg = (i, full) => { const a = Math.max(0, i - 1), xs = [PT[a][0], PT[i][0]], ys = [PT[a][1], PT[i][1]], F = VB[2] / VB[3]; let w = Math.max(100, (Math.max(...xs) - Math.min(...xs)) * 1.9), h = Math.max(100 / F, (Math.max(...ys) - Math.min(...ys)) * 1.9); w / h < F ? w = h * F : h = w / F; if (full) [w, h] = [VB[2], VB[3]];
  const box = full ? VB : [avg(xs) - w / 2, avg(ys) - h / 2, w, h], k = box[2] / VB[2], reg = placeOf(i)?.reg, near = STAGES.map((s, n) => ({ lt: s[0], lon: s[1], lat: s[2], n })).filter(s => (full ? s.n === i || s.n === STAGES.length - 1 : s.n === a || s.n === i));
  return `<svg class="gmap leg" viewBox="${box.map(n => n.toFixed(1)).join(' ')}" role="img" aria-label="Karte: Dein Weg ${i ? `von ${STAGES[i - 1][0]} ` : ''}nach ${STAGES[i][0]}">${BEZIRKE.map(b => `<path class="bz ${b.id === reg ? 'hi' : ''}" d="${b.d}"/>`).join('')}${a ? `<path class="way" d="${wayD(0, a)}" style="stroke-width:${3 * k}px"/>` : ''}${i ? `<path class="way new" pathLength="1" d="${wayD(a, i)}" style="stroke-width:${5 * k}px"/>` : ''}
    ${full && i < STAGES.length - 1 ? `<path class="way off" d="${wayD(i, STAGES.length - 1)}"/><path class="star" d="M0-11l3.2 7.2 7.8.8-5.8 5.3 1.6 7.7L0 6.1-6.8 10l1.6-7.7L-11-3l7.8-.8z" transform="translate(${PT.at(-1).map(n => n.toFixed(1)).join(' ')}) scale(.8)"/>` : ''}${STAGES.map((s, n) => n > i ? '' : `<circle class="${n === i ? 'goal' : ''}" cx="${PT[n][0]}" cy="${PT[n][1]}" r="${(n === i ? 8 : 4.5) * k}" style="stroke-width:${2 * k}px"/>`).join('')}${labels(near, k, box).map(({ x, tx, ty, a: e }) => `<text x="${tx}" y="${ty}" text-anchor="${e}" style="font-size:${15 * k}px;stroke-width:${4 * k}px">${x.lt}</text>`).join('')}</svg>`; };
const legPage = i => { const p = placeOf(i), st = stage(), km = Math.round(legKm(i)), im = p && (PICS_O[p.id] || ['ort-' + p.id])[0], lk = i && LOOKS[i - 1]; hush();
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span class="mute">Level ${i + 1} von ${STAGES.length}</span></div>${legSvg(i)}<h1 style="margin-top:14px">Level ${i + 1}: <span lang="lt">${STAGES[i][0]}</span></h1>
    <p class="mute" style="margin-top:4px">${i ? `Von ${STAGES[i - 1][0]} ${km < 1 ? 'nur ein paar Schritte' : `${km} km Luftlinie`}, seit Nida ${wayKm(i)} km.` : 'Hier an der Ostsee beginnt dein Weg durch Litauen.'}${S.lvd[i] ? ` Erreicht ${nice(S.lvd[i])}.` : ''}</p>
    ${p ? `${pic(im)}${bi(p.text.slice(0, 1), p.ltText)}<h3 style="margin-top:18px">Das gibt es hier</h3><ul class="tip">${p.see.slice(0, 3).map(([l, d]) => `<li><b lang="lt">${l}</b>: ${d}</li>`).join('')}</ul>` : ''}
    ${lk ? `<p class="mute">Freigeschaltet: ${lk[2]} (${KINDS[lk[0]][0]})</p>` : ''}<h3 style="margin-top:22px">Dein ganzer Weg</h3>${legSvg(i, true)}
    ${i === STAGES.length - 1 ? `<p class="tip">Das ist das Ende des Pfads: quer durch ganz Litauen, ${wayKm(i)} km. Ab hier sammelst du nur noch Sterne.</p>` : `<p class="mute">Das große Ziel ganz am Ende: <b lang="lt">${STAGES.at(-1)[0]}</b>.</p>`}${p ? '<button class="big ghost" id="lo">Mehr über diesen Ort</button>' : ''}<div class="again" style="margin-top:10px">${i ? '<button class="big ghost" id="lp" style="flex:1;width:auto">Level davor</button>' : ''}${i < st ? '<button class="big" id="go">Nächstes Level</button>' : ''}</div>${i === st && STAGES[i + 1] ? `<p class="mute" style="margin-top:14px">Noch ${num(Math.ceil(STAGES[i + 1][3] - S.tok))} Tokens, dann geht der Weg weiter.</p>` : ''}</div>`;
  fillPics(); scrollTo(0, 0); $('#x').onclick = collection; if ($('#lo')) $('#lo').onclick = () => geoPage(p.reg, p.id); if ($('#lp')) $('#lp').onclick = () => legPage(i - 1); if ($('#go')) $('#go').onclick = () => legPage(i + 1);
  view.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { b.nextElementSibling.hidden = false; b.remove(); }); };
const collection = () => { enter(); const st = stage(), tbl = rows => `<div class="scroll"><table class="tk"><tbody>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`, lv = a => `${a[0]} / ${a[1]} / ${a[2]}`;
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span class="mute">${num(S.tok)} Tokens</span></div><h1>Deine Reise durch Litauen</h1><p class="mute" style="margin:6px 0 0">Level ${st + 1} von ${STAGES.length}. Tokens gehen nie verloren, und jedes Level schaltet ein Design frei.</p>${routeMap()}
    <h2>Deine Etappen</h2><p class="mute" style="margin-top:6px">Zu jedem Level gehört eine Karte mit deinem Weg. Tippe eine an.</p><div class="looks legs">${STAGES.map((s, i) => i <= st ? `<button data-leg="${i}">${legSvg(i)}<b>Level ${i + 1}: <span lang="lt">${s[0]}</span></b><small>${i ? `${Math.round(legKm(i))} km weiter` : 'Start'}</small></button>` : '').reverse().join('')}</div>
    <section><h2>Deine Sammlung</h2><p class="mute" style="margin-top:6px">${st} von ${LOOKS.length} Designs freigeschaltet. Tippe eines an, um es zu verwenden.</p>
    ${Object.entries(KINDS).map(([k, [t, std]]) => `<section style="margin-top:24px"><h3>${t}</h3><div class="looks">${[[k, '', std], ...LOOKS.filter(l => l[0] === k)].map(([, v, n]) => { const on = open_(k, v), at = LOOKS.findIndex(l => l[0] === k && l[1] === v) + 1; return `<button data-w="${k}|${v}" aria-pressed="${on && look(k) === v}" ${on ? '' : 'disabled'}>${prev(k, v)}<b>${n}</b><small>${on ? (v ? 'Freigeschaltet' : 'Von Anfang an') : `Ab ${STAGES[at][0]}, ${num(STAGES[at][3])} Tokens`}</small></button>`; }).join('')}</div></section>`).join('')}</section>
    <section><h2>So sammelst du Tokens</h2>${tbl([['Hörtext (A1 / A2 / B1)', lv(TOK.listen)], ['Artikel oder Geschichte', TOK.art], ['Rollenspiel', TOK.talk], ['Lesetext (A1 / A2 / B1)', lv(TOK.read)], ['Lektion (A1 / A2 / B1)', lv(TOK.lesson)], ['Gespräch üben', TOK.phr], ['Karten-Quiz', TOK.quiz], ['Neuer Bezirk / neuer Ort auf der Karte', `${TOK.bez} / ${TOK.ort}`], ['Grammatikkapitel (A1 / A2 / B1)', lv(TOK.gram)], ['Höraufgabe richtig', 3], ['Schreiben oder Satz bauen richtig', 2], ['Auswahl richtig', 1], ['Neues Wort (A1 / A2 / B1)', lv(TOK.word)]])}<p class="mute">Machst du etwas an einem anderen Tag noch einmal, gibt es ein Drittel.</p></section>
    <section><h2>Dein Serienbonus</h2><p>Heute zählt alles <b>${mal(bonus())}</b>. Je länger deine Serie, desto mehr ist jede Aufgabe wert.</p>${tbl(BONUS.slice(1).map(([d, f]) => [`ab ${d} Tagen in Folge`, mal(f)]))}</section></div>`;
  scrollTo(0, 0); $('#x').onclick = leave;
  view.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.w.split('|'); wear(k, v); view.querySelectorAll(`[data-w^="${k}|"]`).forEach(o => o.setAttribute('aria-pressed', o === b)); }); view.querySelectorAll('[data-leg]').forEach(b => b.onclick = () => legPage(+b.dataset.leg)); };
const dur = s => { const m = Math.floor(s / 60); return s > 0 && m < 1 ? 'unter 1 min' : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const nice = d => { const [y, m, t] = d.split('-'); return d === day() ? 'heute' : `am ${+t}.${+m}.${y}`; };
const some = (n, one, more) => `${num(n)} ${n === 1 ? one : more}`;
const longest = () => { let best = 0, n = 0, last = 0; Object.keys(S.xp).filter(d => S.xp[d]).sort().forEach(d => { const t = Date.parse(d); n = t - last === 864e5 ? n + 1 : 1; last = t; best = Math.max(best, n); }); return best; };
const records = () => { const top = o => Object.entries(o).reduce((a, b) => b[1] > a[1] ? b : a, ['', 0]), per = k => Object.fromEntries(Object.entries(S.cnt).map(([d, c]) => [d, c[k] || 0])), t = day(), c = S.cnt[t] || {}, now = (v, f) => v[0] && v[0] !== t ? `${nice(v[0])}, heute ${f}` : v[0] ? 'heute aufgestellt' : 'noch offen';
  const time = top(S.time), art = top(per('a')), ear = top(per('h')), wo = top(per('w')), tk = top(S.tokd), all = Object.values(S.time).reduce((a, b) => a + b, 0), hr = top(S.hrs), wd = Array(7).fill(0); Object.entries(S.time).forEach(([d, s]) => { wd[new Date(d + 'T12:00').getDay()] += s; });
  const part = h => h < 5 ? 'mitten in der Nacht' : h < 10 ? 'am Morgen' : h < 12 ? 'am Vormittag' : h < 14 ? 'zu Mittag' : h < 18 ? 'am Nachmittag' : h < 22 ? 'am Abend' : 'spät am Abend', fl = all / 50400;
  return [['Meiste Nutzung an einem Tag', dur(time[1]), now(time, dur(S.time[t] || 0))], ['Längste Sitzung', dur(S.sesBest), S.sesDay ? nice(S.sesDay) : 'noch offen'], ['Meiste Artikel an einem Tag', num(art[1]), now(art, num(c.a || 0))], ['Meiste Hörtexte an einem Tag', num(ear[1]), now(ear, num(c.h || 0))], ['Meiste neue Wörter an einem Tag', num(wo[1]), now(wo, num(c.w || 0))], ['Meiste Tokens an einem Tag', num(tk[1]), now(tk, num(S.tokd[t] || 0))], ['Längste Serie', days(longest()), `gerade ${days(streak())}`]].map(([n, v, x]) => `<div class="rec"><span>${n}</span><b>${v}</b><small>${x}</small></div>`).join('')
    + (all >= 60 ? `<ul class="tip" style="margin-top:16px"><li>Insgesamt hast du ${dur(all)} Litauisch gelernt.</li><li>${fl < 1 ? `Das sind ${Math.max(1, Math.round(fl * 100))} % eines 14-Stunden-Flugs.` : `Das füllt ${fl.toFixed(1).replace('.', ',')} Flüge zu je 14 Stunden.`}</li><li>In der Zeit laufen ${(all / 5400).toFixed(1).replace('.', ',')} Fußballspiele, ohne Nachspielzeit.</li><li>Am liebsten lernst du ${part(+hr[0])}, dein stärkster Wochentag ist ${['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][wd.indexOf(Math.max(...wd))]}.</li></ul>` : ''); };
let calOff = 0, calDay = '';
const calendar = () => { const n = new Date(), a = new Date(n.getFullYear(), n.getMonth() + calOff, 1), y = a.getFullYear(), m = a.getMonth(), p = `${y}-${String(m + 1).padStart(2, '0')}`, len = new Date(y, m + 1, 0).getDate(), t = day(), first = [...Object.keys(S.xp), ...Object.keys(S.time), t].sort()[0].slice(0, 7); if (!calDay) calDay = t;
  const heat = d => { const s = S.time[d] || 0, x = S.xp[d] || 0; return s >= 1800 || x >= S.goal * 2 ? 3 : s >= 600 || x >= S.goal ? 2 : s >= 60 || x ? 1 : 0; }, c = S.cnt[calDay] || {}, did = [S.time[calDay] && dur(S.time[calDay]), c.a && some(c.a, 'Artikel', 'Artikel'), c.h && some(c.h, 'Hörtext', 'Hörtexte'), c.w && some(c.w, 'neues Wort', 'neue Wörter'), S.xp[calDay] && some(S.xp[calDay], 'Punkt', 'Punkte'), S.tokd[calDay] && some(S.tokd[calDay], 'Token', 'Tokens')].filter(Boolean), [, cm, cd] = calDay.split('-');
  $('#kal').innerHTML = `<div class="cals"><button data-mo="-1" aria-label="Voriger Monat" ${p <= first ? 'disabled' : ''}>‹</button><b>${a.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</b><button data-mo="1" aria-label="Nächster Monat" ${calOff >= 0 ? 'disabled' : ''}>›</button></div>
    <div class="month">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(w => `<em>${w}</em>`).join('')}${'<span></span>'.repeat((a.getDay() + 6) % 7)}${[...Array(len)].map((_, i) => { const d = `${p}-${String(i + 1).padStart(2, '0')}`, h = heat(d); return `<button class="d ${h ? 'a' + h : ''}" data-d="${d}" aria-pressed="${d === calDay}" ${d > t ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}</div>
    <p role="status"><b>${+cd}.${+cm}.:</b> ${did.join(', ') || 'nichts gelernt'}</p><p class="mute">Kräftiger ab 10 Minuten oder erreichtem Tagesziel, am kräftigsten ab 30 Minuten oder doppeltem Ziel.</p>`; };

const PAGES = {
  home() {
    const d = due().length, xp = S.xp[day()] || 0, next = LESSONS.find(l => !S.done[l.id]), n = streak();
    view.innerHTML = `<header class="hero"><h1>${n || xp ? 'Labas! Schön, dass du da bist' : 'Labas! Lern Litauisch'}</h1>
      <div class="stats"><div><b>${days(n)}</b><span>${GS}</span></div><div><b>${xp} / ${S.goal}</b><span>Punkte heute</span></div><div><b>${known().length}</b><span>Wörter</span></div></div>${SCENES[look('bild')] || scene}</header>
      <div class="pad">${storyCard()}${known().length >= 4 ? `<button class="big ${S.dly === day() ? 'ghost' : ''}" id="dly">${S.dly === day() ? 'Noch ein Rückblick' : 'Täglicher Rückblick'}</button>` : ''}${d ? `<button class="big ${known().length >= 4 ? 'ghost' : ''}" id="rev">${d} ${d === 1 ? 'Wort' : 'Wörter'} wiederholen</button>` : ''}
      ${next ? `<button class="big ${d ? 'ghost' : ''}" id="next">Lektion starten: ${next.title}</button>` : ''}
      ${!d && known().length ? '<button class="big ghost" id="free">Frei üben</button>' : ''}
      <div style="margin-top:16px">${trip()}</div>${forYou()}
      ${update ? '<p class="tip">Eine neue Version ist geladen. <button class="chip" id="re">Jetzt neu starten</button></p>' : ''}
      ${LEVELS.map(([k, name]) => { const ls = LESSONS.filter(l => l.level === k), n = ls.filter(l => S.done[l.id]).length; return `<details class="lvl" ${(next?.level || 'A1') === k ? 'open' : ''}><summary><h2>${k} ${name}</h2><span class="mute">${n} von ${ls.length} Lektionen</span></summary>${ls.map(l => { const i = LESSONS.indexOf(l); return `<button class="lesson" data-l="${i}">${sash(i, !!S.done[l.id])}<span><b>${l.title}</b><small lang="lt">${l.lt}</small></span><span class="chip">${S.done[l.id] ? 'Geschafft' : l.words.length + ' Wörter'}</span></button>`; }).join('')}</details>`; }).join('')}
      <section><h2>Sprachverständnis</h2><p class="mute" style="margin-top:6px">Ganze Texte zum Lesen und Hören, mit Fragen.</p>${TEXTS.map((t, i) => `<button class="lesson" data-t="${i}">${sash(i + 30, !!S.texts[t.id])}<span><b lang="lt">${t.title}</b><small>${t.level}, ${t.kind === 'read' ? 'Lesen' : 'Hören'}: ${t.de}</small></span><span class="chip">${S.texts[t.id] ? 'Geschafft' : ''}</span></button>`).join('')}</section></div>`;
    $('#trip').onclick = collection; $('#stc').onclick = () => { enter(); storyPage(); };
    $('#dly')?.addEventListener('click', startDaily); $('#vt')?.addEventListener('click', () => { enter(); testPage(); }); { const e = view.querySelector('[data-e]') ? empf() : []; view.querySelectorAll('[data-e]').forEach(b => b.onclick = () => startKurs(e[+b.dataset.e])); }
    $('#rev')?.addEventListener('click', () => startReview(due().slice(0, 15)));
    $('#free')?.addEventListener('click', () => startReview(shuffle(known()).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b).slice(0, 12)));
    $('#next')?.addEventListener('click', () => startLesson(LESSONS.indexOf(next)));
    view.querySelectorAll('[data-l]').forEach(b => b.onclick = () => startLesson(+b.dataset.l));
    view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { enter(); textPage(+b.dataset.t); });
    $('#re')?.addEventListener('click', () => location.reload());
  },
  grammar() {
    const weak = Object.entries(S.drill).filter(([, d]) => d.no && d.ok + d.no >= 3).sort((a, b) => b[1].no / (b[1].ok + b[1].no) - a[1].no / (a[1].ok + a[1].no)).slice(0, 3);
    view.innerHTML = `<div class="head"><h1>Grammatik</h1><p class="mute">Erst die Regel lesen, dann im Trainer üben, bis die Endungen von selbst kommen.</p></div><div class="pad">
      <h2>Formentrainer</h2><p class="mute" style="margin:6px 0 12px">Bildet immer neue Aufgaben aus ${NOUNS.length} Nomen, ${ADJS.length} Adjektiven und ${VERBS.length} Verben.${weak.length ? ` Übe besonders: ${weak.map(w => esc(w[0])).join(', ')}.` : ''}</p>
      <div class="modes">${MODES.map(([k, n, d]) => `<button class="opt" data-m="${k}">${n}<small class="mute">${d}</small></button>`).join('')}</div>
      ${LEVELS.map(([k, name]) => `<section><h2>${k} ${name}</h2>${GRAMMAR.filter(g => g.level === k).map(g => `<button class="lesson g" data-g="${GRAMMAR.indexOf(g)}"><b>${g.title}</b><span class="chip">${S.gram[g.id] ? 'Geschafft' : ''}</span></button>`).join('')}</section>`).join('')}</div>`;
    view.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { enter(); grammarPage(+b.dataset.g); });
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { enter(); drillSetup(b.dataset.m); });
  },
  stories() {
    const row = (o, i, on, sub, a) => `<button class="lesson" data-${a}="${i}">${thumb(rich(o).img?.[0], sash(i + (a === 'n' ? 60 : a === 'o' ? 80 : 0), on))}<span><b>${o.title}</b><small>${sub}</small></span><span class="chip">${on ? 'Gelesen' : ''}</span></button>`;
    view.innerHTML = `<div class="head"><h1>Litauen verstehen</h1></div><div class="pad" style="padding-top:8px"><div class="jump">${[['today', 'Heute'], ['map', 'Geografie'], ...TOPICS.map(t => [t.id, t.short]), ['land', 'Land'], ['hist', 'Geschichte']].map(([k, n]) => `<button class="chip" data-j="${k}">${n}</button>`).join('')}</div>
      ${TODAY.length ? `<h2 id="j-today">Litauen heute</h2><p class="mute" style="margin-top:6px">Politik, Wirtschaft und aktuelle Themen. ${TODAY_NOTE}</p>${TODAY.map((t, i) => row(t, i, !!S.today[t.id], t.year, 'n')).join('')}` : ''}
      <section id="j-map"><h2>Geografie</h2><p class="mute" style="margin-top:6px">Tippe auf einen Bezirk und klick dich durch Städte, Sehenswürdigkeiten und Klima. ${BEZIRKE.filter(b => S.map[b.id]).length} von ${BEZIRKE.length} Bezirken und ${ORTE.filter(o => S.map[o.id]).length} von ${ORTE.length} Orten besucht.</p><div class="geo">${geoSvg()}</div><button class="big ghost" id="mapgo">Karte öffnen</button></section>
      ${TOPICS.map((g, n) => `<section id="j-${g.id}"><h2>${g.title}</h2><p class="mute" style="margin-top:6px">${g.sub}</p>${g.items.map((t, i) => row(t, n + '-' + i, !!S.topics[t.id], t.year, 'c')).join('')}</section>`).join('')}
      <section id="j-land"><h2>Land und Landschaft</h2>${MAP}${GEO.map((t, i) => row(t, i, !!S.geo[t.id], t.year, 'o')).join('')}</section>
      <section id="j-hist"><h2>Geschichte</h2><p class="mute" style="margin-top:6px">${LESSONS.filter(l => S.stories[l.id]).length} von ${LESSONS.length} gelesen. Nach jeder Lektion wartet eine neue.</p>${LESSONS.map((l, i) => row({ ...l.story, id: l.id }, i, !!S.stories[l.id], l.story.year, 's')).join('')}</section>
      <section><h2>Schon gewusst?</h2><ul class="tip" style="margin-top:12px">${FACTS.map(f => `<li>${f}</li>`).join('')}</ul></section></div>`;
    view.querySelectorAll('[data-j]').forEach(b => b.onclick = () => $('#j-' + b.dataset.j).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
    view.querySelectorAll('.bz').forEach(b => { b.onclick = () => { enter(); geoPage(b.dataset.z); }; b.onkeydown = keyGo; }); $('#mapgo').onclick = () => { enter(); geoPage(); };
    view.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const [n, i] = b.dataset.c.split('-'); enter(); article(TOPICS[n].items[i], +n * 9 + +i + 100, S.topics, leave); });
    view.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { enter(); story(+b.dataset.s, leave); });
    view.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { enter(); article(GEO[+b.dataset.o], +b.dataset.o + 80, S.geo, leave); });
    view.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { enter(); article(TODAY[+b.dataset.n], +b.dataset.n + 60, S.today, leave); });
  },
  words() {
    view.innerHTML = `<div class="head"><h1>Wörter</h1></div><div class="pad" style="padding-top:8px"><input id="q" type="search" placeholder="Deutsch oder Litauisch suchen" aria-label="Wörter suchen" autocomplete="off">
      <div id="packs"><section style="margin-top:22px"><h2>Wortpakete</h2><p class="mute" style="margin-top:6px">${base.length} Wörter stecken in der App. Lerne immer zehn neue, danach kommen sie von selbst in die Wiederholung.</p>${PACKS.map((p, i) => { const n = p.words.filter(w => S.cards[w.id]).length; return `<button class="lesson" data-p="${i}">${sash(i + 150, n === p.words.length)}<span><b>${p.title}</b><small lang="lt">${p.lt}</small></span><span class="chip">${n} / ${p.words.length}</span></button>`; }).join('')}</section>
      <section><h2>Gespräche</h2><p class="mute" style="margin-top:6px">Fertige Sätze, die du wirklich brauchst.</p>${PHRASES.map((p, i) => `<button class="lesson" data-r="${i}">${sash(i + 220, !!S.phr[p.id])}<span><b>${p.title}</b><small>${p.s.length} Sätze</small></span><span class="chip">${S.phr[p.id] ? 'Geschafft' : ''}</span></button>`).join('')}</section>
      <section id="talks"><h2>Rollenspiele</h2><p class="mute" style="margin-top:6px">Jemand spricht mit dir. Antworte laut, dann vergleiche.</p>${TALKS.map((p, i) => `<button class="lesson" data-k="${i}">${sash(i + 260, !!S.phr[p.id])}<span><b>${p.title}</b><small>${p.level}, ${p.turns.length} Antworten</small></span><span class="chip">${S.phr[p.id] ? 'Geschafft' : ''}</span></button>`).join('')}</section></div>
      <details><summary>Eigenes Wort hinzufügen</summary><form id="add"><label for="nl">Litauisch</label><input id="nl" lang="lt" autocapitalize="off" autocorrect="off" autocomplete="off" required>
      <label for="nd">Deutsch</label><input id="nd" autocomplete="off" required><p id="msg" class="mute" role="status" style="margin:8px 0"></p><button class="big">Speichern</button></form></details><div id="list"></div></div>`;
    const level = w => { const c = S.cards[w.id]; return !c ? 'neu' : c.b < 2 ? 'am Lernen' : c.b < 4 ? 'gefestigt' : 'sicher'; };
    const list = () => { const q = plain($('#q').value); const hit = allWords().filter(w => q ? plain(w.lt).includes(q) || plain(w.de).includes(q) : w.own || S.cards[w.id]), r = hit.slice(0, 80); $('#packs').hidden = !!q;
      $('#list').innerHTML = (q ? '' : '<h2 style="margin:26px 0 8px">Deine Wörter</h2>') + (r.map(w => `<div class="row"><span><b lang="lt">${esc(w.lt)}</b><small class="mute">${esc(w.de)}</small></span><span class="mute">${level(w)}${w.own ? ` <button data-del="${esc(w.id)}" class="chip">Löschen</button>` : ''}</span>${sayBtn(w.lt)}</div>`).join('') || `<p class="mute">${q ? 'Kein Wort gefunden.' : 'Noch keine. Starte eine Lektion oder ein Wortpaket.'}</p>`) + (hit.length > 80 ? `<p class="mute">${hit.length - 80} weitere, bitte suchen.</p>` : ''); };
    $('#q').oninput = list; list();
    view.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { enter(); packPage(+b.dataset.p); });
    view.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { enter(); phrasePage(+b.dataset.r); });
    view.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { enter(); talkPage(+b.dataset.k); });
    $('#list').onclick = e => { const b = e.target.closest('[data-del]'); if (!b) return; if (b.dataset.sure) { S.own = S.own.filter(w => w.id !== b.dataset.del); delete S.cards[b.dataset.del]; save(); list(); } else { b.dataset.sure = 1; b.textContent = 'Wirklich?'; } };
    $('#add').onsubmit = e => { e.preventDefault(); const lt = $('#nl').value.trim(), de = $('#nd').value.trim(); if (!lt || !de) return;
      if (allWords().some(w => w.lt.toLowerCase() === lt.toLowerCase())) { $('#msg').textContent = `„${lt}“ gibt es schon.`; return; }
      const id = 'own-' + Date.now(); S.own.push({ id, lt, de, own: true }); S.cards[id] = { b: 0, due: day() }; S.wst[id] = { f: day() }; save(); e.target.reset(); $('#msg').textContent = `„${lt}“ gespeichert. Es kommt in der nächsten Wiederholung dran.`; list(); };
  },
  progress() {
    if (!document.hidden) tick();
    const k = known(), lv = [['Am Lernen', c => c.b < 2], ['Gefestigt', c => c.b >= 2 && c.b < 4], ['Sicher', c => c.b >= 4]].map(([n, f]) => [n, k.filter(w => f(S.cards[w.id])).length]);
    const week = [...Array(7)].map((_, i) => { const o = i - 6, d = new Date(); d.setDate(d.getDate() + o); return [['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'][d.getDay()], S.xp[day(o)] || 0]; }), max = Math.max(S.goal, ...week.map(w => w[1]));
    const xp = S.xp[day()] || 0, tot = S.right + S.wrong, sum = Object.values(S.xp).reduce((a, b) => a + b, 0), ld = LESSONS.filter(l => S.done[l.id]).length;
    view.innerHTML = `<div class="head"><h1>Dein Fortschritt</h1></div><div class="pad" style="padding-top:8px">
      <p>${xp >= S.goal ? 'Tagesziel erreicht. Puiku!' : `Noch ${S.goal - xp} Punkte bis zum Tagesziel`}</p><div class="bar"><i style="width:${Math.min(100, xp / S.goal * 100)}%"></i></div>
      <div style="margin-top:18px">${trip()}</div>
      <div class="nums"><div><b>${days(streak())}</b><span class="mute">${GS}</span></div><div><b>${ld} / ${LESSONS.length}</b><span class="mute">Lektionen geschafft</span></div><div><b>${GRAMMAR.filter(g => S.gram[g.id]).length} / ${GRAMMAR.length}</b><span class="mute">Grammatikkapitel</span></div><div><b>${TEXTS.filter(t => S.texts[t.id]).length} / ${TEXTS.length}</b><span class="mute">Lese- und Hörtexte</span></div><div><b>${PHRASES.filter(p => S.phr[p.id]).length} / ${PHRASES.length}</b><span class="mute">Gesprächsthemen</span></div><div><b>${known().length}</b><span class="mute">Wörter begonnen</span></div><div><b>${sum}</b><span class="mute">Punkte insgesamt</span></div><div><b>${tot ? Math.round(S.right / tot * 100) + ' %' : '–'}</b><span class="mute">richtig beantwortet</span></div></div>
      <section><h2>Deine Auswertung</h2><p class="mute" style="margin-top:6px">Skill-Scores von 0 bis 100, aus deinen letzten 40 Antworten je Gebiet.</p>${Object.entries(SK).map(([k, v]) => meter(v[0], score(k))).join('')}${(a => { const n = plus(a.map(l => l.age[0])), o = plus(a.flatMap(l => [l.age[1], l.age[2], l.age[3]])); return `<div class="nums"><div><b>${pct(rate(n))}</b><span class="mute">Fehler bei neuen Wörtern</span></div><div><b>${pct(rate(o))}</b><span class="mute">Fehler bei alten Wörtern</span></div></div>`; })(Object.values(S.log))}<button class="big" id="vl">Alle Verläufe ansehen</button><button class="big ghost" id="vt">Vokabeltest${S.tests.length ? `, zuletzt ${S.tests.at(-1).p} von 100` : ''}</button></section>
      <section><h2>Dein Kalender</h2><div id="kal"></div></section>
      <section><h2>Deine Rekorde</h2>${records()}<p class="mute" style="margin-top:12px">Die Nutzungszeit wird erst seit dieser Version mitgezählt, und nur, wenn du wirklich etwas tust.</p></section>
      <section><h2>Diese Woche</h2><div class="week">${week.map(([n, v], i) => `<div class="${i === 6 ? 't' : ''}"><em style="font-style:normal">${v || ''}</em><span><i style="height:${v / max * 100}%"></i></span>${n}</div>`).join('')}</div></section>
      <section><h2>Dein Wortschatz</h2>${lv.map(([n, v]) => `<div class="box"><span>${n}</span><div class="bar"><i style="width:${k.length ? v / k.length * 100 : 0}%"></i></div><b>${v}</b></div>`).join('')}<p class="mute">${k.length} von ${allWords().length} Wörtern begonnen</p></section>
      ${Object.keys(S.drill).length ? `<section><h2>Deine Formen</h2><p class="mute" style="margin-top:6px">Trefferquote im Formentrainer</p>${Object.entries(S.drill).map(([n, d]) => `<div class="box"><span>${esc(n)}</span><div class="bar"><i style="width:${d.ok / (d.ok + d.no) * 100}%"></i></div><b>${Math.round(d.ok / (d.ok + d.no) * 100)}</b></div>`).join('')}</section>` : ''}
      <section><h2>Letzte acht Wochen</h2><div class="cal" role="img" aria-label="Lerntage der letzten acht Wochen">${[...Array(56)].map((_, i) => { const v = S.xp[day(i - 55)] || 0; return `<i style="${v ? `background:var(--act);opacity:${v >= S.goal ? 1 : .5}` : ''}"></i>`; }).join('')}</div><p class="mute">Kräftig heißt: Tagesziel erreicht.</p></section>
      <section><h2>Einstellungen</h2><label for="goal">Tagesziel</label><select id="goal">${[30, 60, 100, 150].map(g => `<option value="${g}" ${g === S.goal ? 'selected' : ''}>${g} Punkte</option>`).join('')}</select>
      <label for="ziel">Tag der ${GS}</label><input id="ziel" type="date" value="${S.ziel}">
      <p style="margin-top:16px"><b>Offline:</b> ${offline ? 'bereit, die App startet auch im Flugmodus.' : 'noch nicht bereit. Öffne die App einmal mit Internet.'}</p>
      <label class="check"><input type="checkbox" id="snd" ${S.sound ? 'checked' : ''}> Hörübungen in Lektionen und Wiederholungen</label>
      <p class="mute">${clips ? 'Audios sind geladen.' : 'Audios sind noch nicht geladen.'} Die Stimme ist computergeneriert (KI), keine menschliche Aufnahme: Piper-Stimme „Reginutė“, CC BY 4.0, trainiert mit dem LIEPA-Korpus der Universität Vilnius. Einzelne Betonungen können falsch sein.</p>
      <details><summary>Fortschritt sichern oder übertragen</summary><p class="mute">Kopiere den Text und bewahre ihn auf, z. B. in den Notizen. Zum Wiederherstellen einfügen und laden. Das ersetzt den Stand auf diesem Gerät.</p><textarea id="bak" rows="4" aria-label="Sicherung">${esc(JSON.stringify(S))}</textarea><p id="bmsg" class="mute" role="status"></p><button class="big" id="cp">Kopieren</button><button class="big ghost" id="ld">Eingefügten Stand laden</button></details></section></div>`;
    $('#vl').onclick = () => { enter(); statPage(); scrollTo(0, 0); }; $('#vt').onclick = () => { if (known().length < 5) return toast('Lern zuerst ein paar Wörter.'); enter(); testPage(); };
    $('#trip').onclick = collection; calOff = 0; calDay = ''; calendar();
    $('#kal').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mo) calOff += +b.dataset.mo; else calDay = b.dataset.d; calendar(); };
    $('#goal').onchange = e => { S.goal = +e.target.value; save(); show('progress'); };
    $('#ziel').onchange = e => { if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { S.ziel = e.target.value; save(); } };
    $('#snd').onchange = e => { S.sound = e.target.checked; save(); };
    $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); $('#bmsg').textContent = 'Kopiert.'; } catch { $('#bak').select(); $('#bmsg').textContent = 'Text ist markiert, bitte von Hand kopieren.'; } };
    $('#ld').onclick = () => { try { const d = JSON.parse($('#bak').value); if (!valid(d) || !d.cards || !d.xp) throw 0; S = { ...fresh(), ...d }; save(); settle(); umzug(); dress(); show('progress'); } catch { $('#bmsg').textContent = 'Das ist keine gültige Sicherung. Es wurde nichts geändert.'; } };
  }
};

// ---------- Auswertung: jede erste Antwort zählt, nach Fertigkeit, Thema und Alter des Wortes ----------
const SK = { v: ['Verstehen', 'lesen und erkennen'], s: ['Schreiben', 'Wörter selbst tippen'], h: ['Hören', 'nur nach Gehör'], b: ['Satzbau', 'Sätze zusammensetzen'], g: ['Grammatik', 'Regeln und Endungen'] };
const TH = new Map(THEMEN.flatMap(t => t.m.filter(Boolean).map(m => [m, t.id]))), TN = Object.fromEntries(THEMEN.map(t => [t.id, t.name]));
const WT = new Map([...PACKS.flatMap(p => p.words.map(w => [w.id, TH.get(p.id)])), ...LESSONS.flatMap(l => l.words.map(w => [w[0], TH.get(l.id)]))]), wt = id => WT.get(id) || 'own';
const SENT = new Map([...GRAMMAR.flatMap(g => g.ex.filter(e => e[0].split(' ').length > 2).map(e => [e[0], { s: e, g: ['gram'] }])), ...LESSONS.flatMap(l => l.sentences.map(e => [e[0], { s: e, g: [TH.get(l.id)] }])), ...PHRASES.flatMap(p => p.s.map(e => [e[0], { s: e, g: [TH.get(p.id)] }])), ...MISCH.map(m => [m.lt, { s: [m.lt, m.de], g: m.g, st: m.st }])]);
const tally = (o, k, ok) => { (o[k] ||= [0, 0])[ok ? 0 : 1]++; }, rate = a => a && a[0] + a[1] ? a[1] / (a[0] + a[1]) : null, pct = x => x === null ? '–' : Math.round(x * 100) + ' %';
const zero = r => [...r].filter(c => c === '0').length / r.length, plus = l => l.reduce((a, b) => b ? [a[0] + b[0], a[1] + b[1]] : a, [0, 0]);
const skillOf = it => it.sk || (it.t === 'form' || it.t === 'quiz' ? 'g' : it.t === 'type' ? 's' : it.hear ? 'h' : it.t === 'build' ? 'b' : 'v');
const score = k => { const r = S.skr[k] || ''; return r.length < 5 ? null : Math.round(100 - zero(r) * 100); };
const alter = f => { const n = dayDiff(f, day()); return n < 1 ? 0 : n < 3 ? 1 : n < 7 ? 2 : 3; };
const merke = (it, ok, ses) => { if (it.again) return; const d = day(), k = skillOf(it), L = S.log[d] ||= { sk: {}, th: {}, age: {} };
  const ths = it.w ? [wt(it.w.id)] : it.s ? SENT.get(it.s[0])?.g || ['gram'] : [it.th || 'gram'];
  tally(L.sk, k, ok); S.skr[k] = ((S.skr[k] || '') + (ok ? 1 : 0)).slice(-40); (L.sc ||= {})[k] = score(k);
  ths.forEach(t => { tally(L.th, t, ok); const x = S.tst[t] ||= { r: '' }; tally(x, k, ok); x.r = (x.r + (ok ? 1 : 0)).slice(-20); });
  if (it.w) { const x = S.wst[it.w.id] ||= { f: S.cards[it.w.id] ? day(-1) : d }; tally(x, k, ok); x.l = d; tally(L.age, alter(x.f), ok); }
  if (it.s) { const x = S.sst[it.s[0]] ||= { f: d, b: 0, due: d, n: [0, 0] }; tally(x, 'n', ok); if (!ok) { x.b = Math.max(0, Math.min(x.b, 2) - 1); x.due = d; } else if (x.due <= d) { x.b = Math.min(x.b + 1, 6); x.due = day(GAP[x.b]); } }
  if (ses) { tally(ses, 'p', ok); tally(ses.sk, k, ok); if (it.w) tally(ses.alt, alter(S.wst[it.w.id].f) ? 'alt' : 'neu', ok); if (!ok) ses.miss.push(it.w ? [it.w.lt, it.w.de, it.w.id] : it.s ? [it.s[0], it.s[1]] : it.t === 'form' ? [it.full || it.ans, it.sub] : [it.q[1], it.q[0]]); } save(); };
const stand = () => { const L = S.log[day()] ||= { sk: {}, th: {}, age: {} }, k = known(); L.k = [k.length, k.filter(w => S.cards[w.id].b >= 2).length, k.filter(w => S.cards[w.id].b >= 4).length]; };
const logSes = (ses, o) => { const p = ses.p || [0, 0]; stand(); S.kurse.push({ d: day(), a: o.a, n: o.n, s: Math.round(ses.sec), o: p[0], x: p[0] + p[1] }); S.kurse = S.kurse.slice(-500); save(); };
// Einmalig: Was vor der Auswertung gelernt wurde, gilt als älteres Wissen und darf wieder abgefragt werden
const umzug = () => { if (S.mig) return; const g = day(-1), at = x => typeof x === 'string' && x ? x : g; LESSONS.forEach(l => { if (!S.done[l.id]) return; const f = at(S.done[l.id]); l.words.forEach(w => { if (S.cards[w[0]]) S.wst[w[0]] ||= { f }; }); l.sentences.forEach(e => { S.sst[e[0]] ||= { f, b: 0, due: day(), n: [0, 0] }; }); });
  PHRASES.forEach(p => { if (S.phr[p.id]) p.s.forEach(e => { S.sst[e[0]] ||= { f: at(S.phr[p.id]), b: 0, due: day(), n: [0, 0] }; }); }); Object.keys(S.cards).forEach(id => { S.wst[id] ||= { f: g }; }); S.mig = 1; stand(); save(); };

// ---------- Trainer: Tageswiederholung, empfohlene Kurse ----------
const skBad = k => { const r = S.skr[k] || ''; return r.length < 5 ? .25 : zero(r); }, thBad = t => { const r = S.tst[t]?.r || ''; return r.length < 5 ? null : zero(r); };
const fehl = w => { const x = S.wst[w.id] || {}, [o, n] = plus([x.v, x.s, x.h]); return n / (o + n + 1); };
const mk = (w, k) => k === 's' ? { t: 'type', w } : k === 'h' && S.sound && canSay(w.lt) ? { t: 'pick', w, dir: 'lt', hear: true } : { t: 'pick', w, dir: Math.random() < .5 ? 'lt' : 'de' };
// Je schwächer eine Fertigkeit, allgemein und bei diesem Wort, desto öfter wird sie abgefragt
const task = w => { const b = S.cards[w.id]?.b || 0, x = S.wst[w.id] || {}, m = [['v', b < 1 ? 3 : b < 2 ? 1.5 : .6], ['s', b < 1 ? 0 : b < 2 ? 1 : 2], ['h', S.sound && canSay(w.lt) ? 1.3 : 0]].map(([k, g]) => [k, g * (1 + 3 * skBad(k) + 3 * (rate(x[k]) || 0))]); let z = Math.random() * m.reduce((a, e) => a + e[1], 0); for (const [k, g] of m) if ((z -= g) <= 0) return mk(w, k); return mk(w, 'v'); };
const kGr = () => { const n = {}; known().forEach(w => { const t = wt(w.id); n[t] = (n[t] || 0) + 1; }); return THEMEN.map(t => t.id).filter(t => n[t] >= 5); };
const stufe = () => { const n = st => MISCH.filter(m => m.st === st && S.sst[m.lt]?.n[0]).length; return n(1) < 6 ? 1 : n(2) < 8 ? 2 : 3; };
const bau = lt => { const s = SENT.get(lt).s; return { t: 'build', s, hear: S.sound && canSay(lt) && s[0].split(' ').length < 8 && (S.sst[lt]?.b || 0) > 1 && Math.random() < .4 }; };
// Sätze: zuerst fällige alte, dann neue Mischsätze aus Themen, die schon sitzen
const saetze = (n, neu, gs) => { const G = kGr(), hit = g => !gs || g.some(x => gs.includes(x)), old = Object.entries(S.sst).filter(([lt, x]) => SENT.has(lt) && x.due <= day() && hit(SENT.get(lt).g)).sort((a, b) => a[1].b - b[1].b || Math.random() - .5).map(e => e[0]);
  const fr = shuffle(MISCH.filter(m => !S.sst[m.lt] && m.g.every(g => G.includes(g)) && hit(m.g))).sort((a, b) => (gs ? b.g.filter(g => gs.includes(g)).length - a.g.filter(g => gs.includes(g)).length : 0) || Math.abs(a.st - stufe()) - Math.abs(b.st - stufe())).filter(m => m.st <= stufe() + 1).map(m => m.lt);
  return [...new Set([...fr.slice(0, neu), ...old, ...fr])].slice(0, n).map(bau); };
const KEYM = { ...Object.fromEntries(Object.entries(CASES).filter(([k]) => k !== 'N').map(([k, n]) => [n, ['nomen', [k]]])), ...Object.fromEntries(Object.entries(TENSES).map(([k, n]) => [n, ['verb', [k]]])) };
const formen = n => { const d = Object.entries(S.drill).filter(([k]) => KEYM[k]).sort((a, b) => b[1].no / (b[1].ok + b[1].no) - a[1].no / (a[1].ok + a[1].no)).map(([k]) => KEYM[k]), g = GRAMMAR.filter(x => S.gram[x.id] && x.drill).map(x => [x.drill.m, x.drill.c ? [...x.drill.c] : [x.drill.tense]]), p = [...d.slice(0, 2), ...shuffle(g).slice(0, 2)]; return p.length ? Array.from({ length: n }, (_, i) => makeTask(...p[i % p.length])) : []; };
const regeln = n => shuffle(GRAMMAR.filter(g => S.gram[g.id]).flatMap(g => g.quiz)).slice(0, n).map(q => ({ t: 'quiz', q }));
const alt = () => known().filter(w => (S.wst[w.id]?.f || '') < day());
const lange = (a, b) => (S.wst[a.id]?.l || '').localeCompare(S.wst[b.id]?.l || '');
const warm = n => shuffle(alt()).sort((a, b) => fehl(b) - fehl(a) || lange(a, b)).slice(0, n * 2).sort(() => Math.random() - .5).slice(0, n).map(task);
const daily = () => { const K = known(), has = new Set(), out = [], put = (ws, n) => { for (const w of ws) { if (n < 1) break; if (!has.has(w.id)) { has.add(w.id); out.push(task(w)); n--; } } };
  put(shuffle(K).filter(w => fehl(w) > .2).sort((a, b) => fehl(b) - fehl(a)), 3); put(shuffle(alt()).sort(lange), 4); put(due(), 3);
  const tage = {}; shuffle(alt()).sort(lange).forEach(w => (tage[S.wst[w.id].f] ||= []).push(w)); const reihe = [], T = shuffle(Object.values(tage)); for (let i = 0; i < 5; i++) T.forEach(t => t[i] && reihe.push(t[i])); put(reihe, 4); put(shuffle(K), Math.max(0, 14 - out.length));
  return [...shuffle(out.slice(0, 14)), ...saetze(4, 1), ...formen(2), ...regeln(1)].map((x, i, a) => [x, i < 3 ? i : i < a.length ? 3 + Math.random() * a.length : i]).sort((a, b) => a[1] - b[1]).map(x => x[0]); };
const startDaily = () => run(daily(), ses => { gain('daily', 30, S.dly !== day()); S.dly = day(); save(); finish(ses, 'Rückblick geschafft', true); }, { a: 'Tageswiederholung', n: 'Tageswiederholung' });
const wOf = g => base.filter(w => wt(w.id) === g), knOf = g => known().filter(w => wt(w.id) === g).sort((a, b) => fehl(b) - fehl(a) || S.cards[a.id].b - S.cards[b.id].b);
const kurs = (gs, nOld, neu, nS, only) => { const o = shuffle(gs.flatMap(g => knOf(g).slice(0, Math.ceil(nOld * 1.6 / gs.length)))).slice(0, nOld).map(w => only ? mk(w, only) : task(w)), s = saetze(nS, nS, gs), h = Math.ceil(o.length / 2);
  return [...o.slice(0, h), ...(neu.length ? [{ t: 'new', words: neu }, ...shuffle(neu).map(w => ({ t: 'pick', w, dir: 'lt' }))] : []), ...s.slice(0, 2), ...o.slice(h), ...shuffle(neu).map(w => ({ t: 'type', w })), ...s.slice(2)]; };
const WERK = { v: 'Blitzlesen', s: 'Schreibwerkstatt', h: 'Ohren auf', b: 'Satzwerkstatt', g: 'Endungen festigen' };
const empf = () => { const K = known(), G = kGr(); if (K.length < 8 || !G.length) return []; const heute = S.kurse.filter(k => k.d === day() && k.k).length, salt = day() + heute, out = [], open = g => PACKS.filter(p => TH.get(p.id) === g).flatMap(p => p.words).concat(LESSONS.filter(l => S.done[l.id] && TH.get(l.id) === g).flatMap(lessonWords)).filter(w => !S.cards[w.id]);
  const weak = G.filter(g => thBad(g) !== null).sort((a, b) => thBad(b) - thBad(a)), A = weak[0] || G[hash(salt) % G.length];
  const worst = t => Object.keys(SK).filter(k => S.tst[t]?.[k] && plus([S.tst[t][k]]).reduce((a, b) => a + b) > 2).sort((a, b) => rate(S.tst[t][b]) - rate(S.tst[t][a]))[0];
  const ganz = MISCH.filter(m => m.g.every(g => G.includes(g))), paar = G.filter(g => g !== A).sort((a, b) => (ganz.some(m => m.g.includes(b) && m.g.includes(A)) - ganz.some(m => m.g.includes(a) && m.g.includes(A))) || hash(a + salt) - hash(b + salt));
  if (paar.length) { const drei = paar.length > 1 && stufe() > 1 ? [A, paar[0], paar[1]] : [A, paar[0]], neu = shuffle(drei).flatMap(g => open(g).slice(0, 2)).slice(0, 4); out.push({ id: 'mix', n: drei.map(g => TN[g]).join(' + '), sub: `Mix aus ${drei.length === 2 ? 'zwei' : 'drei'} Themen, Sätze der Stufe ${stufe()}${neu.length ? `, ${some(neu.length, 'neues Wort', 'neue Wörter')}` : ''}`, q: () => kurs(drei, 8, neu, 5) }); }
  if (weak[0] && thBad(weak[0]) > .1) { const w = worst(weak[0]); out.push({ id: 'schwach', n: `Schwachstelle: ${TN[weak[0]]}`, sub: `Zuletzt ${pct(thBad(weak[0]))} Fehler${w && rate(S.tst[weak[0]][w]) > 0 ? `, am meisten beim ${w === 'g' ? 'Bilden der Formen' : SK[w][0]}` : ''}`, q: () => kurs([weak[0]], 12, [], 3) }); }
  const sw = Object.keys(SK).filter(k => (S.skr[k] || '').length >= 8).sort((a, b) => skBad(b) - skBad(a))[0]; if (sw && skBad(sw) > .1) out.push({ id: 'werk', n: WERK[sw], sub: `${SK[sw][0]} ist gerade dein schwächstes Gebiet: ${score(sw)} von 100`, q: () => sw === 'b' ? saetze(12, 5) : sw === 'g' ? [...formen(9), ...regeln(3)] : shuffle(K).sort((a, b) => (rate(S.wst[b.id]?.[sw]) || 0) - (rate(S.wst[a.id]?.[sw]) || 0)).slice(0, 14).map(w => mk(w, sw)) });
  const P = PACKS.filter(p => G.includes(TH.get(p.id)) && p.words.filter(w => !S.cards[w.id]).length > 3).sort((a, b) => LVN[a.level] - LVN[b.level] || hash(a.id + salt) - hash(b.id + salt))[0]; if (P) out.push({ id: 'neu', n: `Ausbauen: ${P.title}`, sub: `Sechs neue Wörter zu „${TN[TH.get(P.id)]}“, gemischt mit altem Stoff`, q: () => kurs([TH.get(P.id)], 6, P.words.filter(w => !S.cards[w.id]).slice(0, 6), 2) });
  return out; };
const startKurs = e => { const q = e.q(); if (!q.length) return toast('Dafür fehlen noch Aufgaben.'); run(q, ses => { gain(`k-${e.id}-${S.kurse.length}`, 25, true); finish(ses, `„${esc(e.n)}“ geschafft`, true); }, { a: 'Empfohlener Kurs', n: e.n, k: 1 }); };
const forYou = () => { const e = empf(); return `<section><h2>Für dich zusammengestellt</h2>${e.length ? `<p class="mute" style="margin-top:6px">Aus deinen Fehlern gebaut. Nach jedem Kurs kommen neue Vorschläge.</p>${e.map((x, i) => `<button class="lesson" data-e="${i}">${sash(hash(x.n) % 300)}<span><b>${esc(x.n)}</b><small>${esc(x.sub)}</small></span><span></span></button>`).join('')}` : '<p class="mute" style="margin-top:6px">Lern zuerst eine Lektion, dann stelle ich dir hier Kurse zusammen.</p>'}${known().length >= 5 ? `<button class="lesson" id="vt">${sash(333)}<span><b>Vokabeltest</b><small>Alles gemischt, mit Punkten und Notiz${S.tests.length ? `. Zuletzt ${S.tests.at(-1).p} von 100` : ''}</small></span><span></span></button>` : ''}</section>`; };

// ---------- Vokabeltest ----------
const NOTE = p => p >= 90 ? 'Sehr gut' : p >= 80 ? 'Gut' : p >= 65 ? 'Befriedigend' : p >= 50 ? 'Genügend' : 'Noch nicht genügend';
const tDat = t => `${+t.d.slice(8)}.${+t.d.slice(5, 7)}.`;
const testRow = (t, i) => `<button class="lesson t" data-ti="${i}"><b class="pt">${t.p}</b><span><b>${esc(t.u)}</b><small>${tDat(t)}, ${t.o} von ${t.x} richtig, ${dur(t.s)}</small>${t.m ? `<small class="nz">„${esc(t.m)}“</small>` : ''}</span><span class="chip">${NOTE(t.p)}</span></button>`;
const testPage = () => { hush(); const K = known(), G = THEMEN.filter(t => K.filter(w => wt(w.id) === t.id).length >= 5), A = alt().length, N = K.length - A;
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span></span></div><h1>Vokabeltest</h1><p class="mute" style="margin:8px 0 6px">Jedes Wort kommt einmal, ohne Tipps und ohne zweite Chance.</p>
    <label for="tu">Welche Wörter?</label><select id="tu"><option value="*">Alle gelernten (${K.length})</option>${A >= 5 ? `<option value="alt">Nur ältere (${A})</option>` : ''}${N >= 5 ? `<option value="neu">Nur heute gelernte (${N})</option>` : ''}${G.map(t => `<option value="${t.id}">${t.name}</option>`).join('')}</select>
    <label for="tn">Wie viele?</label><select id="tn">${[10, 20, 40].filter(n => n < K.length).map(n => `<option ${n === 20 ? 'selected' : ''}>${n}</option>`).join('')}<option value="9999">Alle</option></select>
    <label for="ta">Was wird geprüft?</label><select id="ta"><option value="">Gemischt: verstehen, schreiben, hören</option><option value="v">Nur Verstehen</option><option value="s">Nur Schreiben</option><option value="h">Nur Hören</option></select>
    <button class="big" id="go" style="margin-top:20px">Test starten</button>
    ${S.tests.length ? `<section><h2>Deine Ergebnisse</h2>${S.tests.length > 1 ? chart(S.tests.slice(-20).map((t, i) => [`${tDat(t)} ${t.u}`, [t.p]]), [['Punkte', 1]], { max: 100, idx: true }) : ''}${S.tests.map(testRow).reverse().slice(0, 30).join('')}</section>` : ''}</div>`;
  scrollTo(0, 0); $('#x').onclick = leave; view.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => testView(+b.dataset.ti));
  $('#go').onclick = () => { const u = $('#tu').value, a = $('#ta').value, pool = u === '*' ? K : u === 'alt' ? alt() : u === 'neu' ? K.filter(w => S.wst[w.id]?.f === day()) : K.filter(w => wt(w.id) === u), name = $('#tu').selectedOptions[0].textContent.replace(/ \(\d+\)$/, '') + (a ? `, ${SK[a][0]}` : ''), q = shuffle(pool).slice(0, +$('#tn').value).map((w, i) => mk(w, a || 'vsh'[i % 3]));
    run(shuffle(q), ses => { const [o, n] = ses.p, p = Math.round(o / (o + n) * 100); S.tests.push({ d: day(), u: name, p, o, x: o + n, s: Math.round(ses.sec), sk: ses.sk, alt: ses.alt, miss: ses.miss.slice(0, 60), m: '' }); S.tests = S.tests.slice(-200); save(); gain('test-' + S.tests.length, 30, true); testView(S.tests.length - 1, true); }, { a: 'Vokabeltest', n: name, test: true }); }; };
const testView = (i, neu) => { hush(); const t = S.tests[i], vor = S.tests.slice(0, i).filter(x => x.u === t.u).pop(), dif = vor && t.p - vor.p;
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span class="mute">${esc(t.u)}, ${tDat(t)}</span></div><p class="mute" style="margin-top:8px">${neu ? 'Dein Ergebnis' : 'Ergebnis'}</p><div class="hero2">${t.p}<small> von 100</small></div><h1>${NOTE(t.p)}</h1><p style="margin-top:6px">${t.o} von ${t.x} richtig in ${dur(t.s)}.${vor ? ` ${dif > 0 ? `${dif} Punkte mehr` : dif < 0 ? `${-dif} Punkte weniger` : 'Gleich viel'} ${dif ? 'als' : 'wie'} beim letzten Mal.` : ''}</p>
    <label for="nt" style="margin-top:18px">Notiz (freiwillig)</label><textarea id="nt" rows="3" maxlength="400" placeholder="Zum Beispiel: im Flugzeug gemacht, sehr müde">${esc(t.m)}</textarea><p class="mute" id="nm" role="status">Wird von selbst gespeichert.</p>
    <h3 style="margin-top:20px">Nach Fertigkeit</h3>${['v', 's', 'h'].filter(k => t.sk[k]).map(k => meter(SK[k][0], Math.round(100 - rate(t.sk[k]) * 100))).join('')}
    ${t.alt.alt && t.alt.neu ? `<h3 style="margin-top:20px">Altes und Neues</h3>${meter('Früher gelernt', Math.round(100 - rate(t.alt.alt) * 100))}${meter('Heute gelernt', Math.round(100 - rate(t.alt.neu) * 100))}` : ''}
    ${t.miss.length ? `<h3 style="margin-top:20px">Das hat gefehlt</h3>${t.miss.map(([l, d]) => `<div class="new"><span><b lang="lt">${esc(l)}</b>${esc(d)}</span>${sayBtn(l)}</div>`).join('')}<button class="big" id="fe">Diese Wörter üben</button>` : '<p class="tip">Kein einziger Fehler. Puiku!</p>'}<button class="big ghost" id="ok">Fertig</button></div>`;
  scrollTo(0, 0); $('#x').onclick = $('#ok').onclick = neu ? leave : testPage; $('#nt').oninput = e => { t.m = e.target.value.trim(); save(); $('#nm').textContent = 'Gespeichert.'; };
  $('#fe')?.addEventListener('click', () => { const id = new Set(t.miss.map(m => m[2])), w = known().filter(x => id.has(x.id)).slice(0, 20); run([...shuffle(w).map(x => ({ t: 'pick', w: x, dir: 'lt' })), ...shuffle(w).map(x => ({ t: 'type', w: x }))], ses => finish(ses, 'Lücken geschlossen', true), { a: 'Fehler üben', n: 'Fehler aus dem Test' }); }); };

// ---------- Verläufe ----------
const meter = (n, v, sub = '') => `<div class="box m"><span>${n}${sub ? `<small>${sub}</small>` : ''}</span><div class="bar"><i style="width:${v ?? 0}%"></i></div><b>${v ?? '–'}</b></div>`;
let CH = [];
// Linien: Punkte [Name, [Werte]], Reihen [Name, Farbe]; antippen zeigt den Wert, darunter steht alles als Tabelle
const chart = (pts, ser, { max = 0, unit = '', idx, bar } = {}) => { const n = CH.push({ pts, ser, unit }) - 1, W = 340, H = 168, x0 = 34, x1 = W - 12, y0 = 12, y1 = H - 24; const top = max || (m => { const s = [5, 10, 20, 30, 60, 100, 120, 200, 300, 500, 1000, 2000, 3000].find(s => s >= m); return s || Math.ceil(m / 1000) * 1000; })(Math.max(1, ...pts.flatMap(p => p[1].filter(v => v !== null)))), X = i => pts.length < 2 ? (x0 + x1) / 2 : bar ? x0 + (i + .5) * (x1 - x0) / pts.length : x0 + 6 + i * (x1 - x0 - 12) / (pts.length - 1), Y = v => y1 - v / top * (y1 - y0), bw = Math.min(24, (x1 - x0) / pts.length - 2);
  const g = [0, .5, 1].map(f => `<line class="gr" x1="${x0}" x2="${x1}" y1="${Y(f * top)}" y2="${Y(f * top)}"/><text x="${x0 - 5}" y="${Y(f * top) + 4}" text-anchor="end">${de1(f * top)}</text>`).join('');
  const m = bar ? pts.map((p, i) => p[1][0] ? `<path class="c1f" d="M${X(i) - bw / 2} ${y1}V${Math.min(y1 - 1, Y(p[1][0]) + 4)}q0-4 4-4h${Math.max(0, bw - 8)}q4 0 4 4V${y1}z"/>` : '').join('') : ser.map(([, c], k) => { const q = pts.map((p, i) => [X(i), p[1][k]]).filter(p => p[1] !== null && p[1] !== undefined).map(([x, v]) => [x, Y(v)]); return q.length ? `<path class="ln c${c}" d="M${q.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}"/>${(q.length < 9 ? q : [q.at(-1)]).map(p => `<circle class="c${c}f" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4.5"/>`).join('')}` : ''; }).join('');
  const lab = i => idx ? `Nr. ${S.tests.length - pts.length + i + 1}` : pts[i][0];
  return `<div class="ch">${ser.length > 1 ? `<div class="lgd">${ser.map(([s, c]) => `<span><i class="k${c}"></i>${s}</span>`).join('')}</div>` : ''}<svg viewBox="0 0 ${W} ${H}" data-ch="${n}" role="img" aria-label="Verlauf: ${ser.map(s => s[0]).join(', ')}. Werte stehen in der Tabelle darunter.">${g}<line class="cur" y1="${y0}" y2="${y1}" x1="-9" x2="-9"/>${m}<text x="${x0}" y="${H - 5}">${lab(0)}</text>${pts.length > 1 ? `<text x="${x1}" y="${H - 5}" text-anchor="end">${lab(pts.length - 1)}</text>` : ''}</svg><p class="mute rd" role="status">${rd(n, pts.length - 1)}</p><details class="tb"><summary>Als Tabelle</summary><div class="scroll"><table class="tk"><thead><tr><th></th>${ser.map(s => `<th>${s[0]}</th>`).join('')}</tr></thead><tbody>${pts.map(p => `<tr><td>${esc(p[0])}</td>${p[1].map(v => `<td>${v === null || v === undefined ? '–' : de1(v) + unit}</td>`).join('')}</tr>`).reverse().join('')}</tbody></table></div></details></div>`; };
const rd = (n, i) => { const c = CH[n], p = c.pts[i]; return `<b>${esc(p[0])}:</b> ${c.ser.map(([s], k) => `${s} ${p[1][k] === null || p[1][k] === undefined ? 'keine Daten' : de1(p[1][k]) + c.unit}`).join(', ')}`; };
const chMove = e => { const s = e.target.closest('[data-ch]'); if (!s) return; const n = +s.dataset.ch, L = CH[n].pts.length, r = s.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 340, i = Math.max(0, Math.min(L - 1, L < 2 ? 0 : Math.round((x - 40) / (282 / (L - 1))))), cx = L < 2 ? 181 : 40 + i * 282 / (L - 1), l = s.querySelector('.cur'); l.setAttribute('x1', cx); l.setAttribute('x2', cx); s.parentNode.querySelector('.rd').innerHTML = rd(n, i); };
view.addEventListener('pointerdown', chMove); view.addEventListener('pointermove', chMove);
const spark = v => { const q = v.filter(x => x !== null && x !== undefined); if (q.length < 2) return ''; const lo = Math.min(...q) - 6, hi = Math.max(...q) + 6; return `<svg viewBox="0 0 100 26" class="sp" aria-hidden="true"><path class="ln c1" d="M${q.map((y, i) => `${(3 + i * 94 / (q.length - 1)).toFixed(1)} ${(24 - (y - lo) / (hi - lo) * 22).toFixed(1)}`).join('L')}"/></svg>`; };
const proz = a => { const r = rate(a); return r === null ? null : Math.round(r * 100); };
let stTage = 30, stSk = '';
const statPage = () => { hush(); CH = []; stand(); const von = day(1 - stTage), D = Object.keys(S.log).filter(d => d >= von).sort(), L = D.map(d => S.log[d]), kd = d => `${+d.slice(8)}.${+d.slice(5, 7)}.`, act = D.filter(d => Object.keys(S.log[d].sk).length), pts = f => act.map(d => [kd(d), f(S.log[d])]);
  const neu = plus(L.map(l => l.age[0])), old = plus(L.flatMap(l => [l.age[1], l.age[2], l.age[3]])), ku = S.kurse.filter(k => k.d >= von), arten = [...new Set(ku.map(k => k.a))].map(a => { const l = ku.filter(k => k.a === a), s = l.reduce((x, k) => x + k.s, 0); return [a, l.length, s / l.length, s / Math.max(1, l.reduce((x, k) => x + k.x, 0)), plus(l.map(k => [k.o, k.x - k.o]))]; }).sort((a, b) => b[1] - a[1]);
  const th = THEMEN.filter(t => S.tst[t.id]).map(t => [t, plus(Object.keys(SK).map(k => S.tst[t.id][k])), thBad(t.id)]).sort((a, b) => rate(b[1]) - rate(a[1])), hard = known().filter(w => fehl(w) > 0).sort((a, b) => fehl(b) - fehl(a)).slice(0, 10), zeit = [...Array(Math.min(stTage, 30))].map((_, i) => { const d = day(i + 1 - Math.min(stTage, 30)); return [kd(d), [Math.round((S.time[d] || 0) / 60)]]; });
  const leer = '<p class="mute">Hier erscheint etwas, sobald du ein paar Aufgaben gelöst hast.</p>', wo = d => { const l = Object.keys(S.log).filter(x => x <= d).sort().reverse(); return k => { for (const x of l) if (S.log[x].sc?.[k] !== undefined && S.log[x].sc[k] !== null) return S.log[x].sc[k]; return null; }; }, vor = wo(day(-7)), cell = a => { const r = rate(a); return r === null ? '<td>–</td>' : `<td style="background:color-mix(in srgb,var(--c2) ${Math.round(Math.min(.6, r) * 90)}%,transparent)">${Math.round(r * 100)}</td>`; };
  view.innerHTML = `<div class="ses st"><div class="top"><button id="x" aria-label="Schließen">×</button><span></span></div><h1>Deine Verläufe</h1><p class="mute" style="margin:8px 0 14px">Gezählt wird immer deine erste Antwort. Aufgezeichnet wird seit dieser Version der App.</p>
    <div class="jump" role="group" aria-label="Zeitraum">${[[7, '7 Tage'], [30, '30 Tage'], [365, 'Alles']].map(([n, t]) => `<button class="chip" data-zr="${n}" aria-pressed="${n === stTage}">${t}</button>`).join('')}</div>
    <section><h2>Skill-Scores</h2><p class="mute">0 bis 100: So viele deiner letzten 40 Antworten waren richtig.</p><div class="sk5">${Object.entries(SK).map(([k, [n, sub]]) => { const s = score(k), v = vor(k), r = (S.skr[k] || '').length; return `<div><span>${n}</span><b>${s ?? '–'}</b>${s === null ? `<small>noch ${some(5 - r, 'Antwort', 'Antworten')}</small>` : `<small>${v === null ? sub : v === s ? 'wie vor einer Woche' : `${s > v ? '▲ +' : '▼ −'}${Math.abs(s - v)} in einer Woche`}</small>`}${spark(act.map(d => S.log[d].sc?.[k]))}</div>`; }).join('')}</div></section>
    <section><h2>Altes gegen Neues</h2><p class="mute">Fehlerquote bei Wörtern, die du am selben Tag gelernt hast, und bei älteren.</p><div class="nums"><div><b>${pct(rate(neu))}</b><span class="mute">Fehler bei Neuem (${neu[0] + neu[1]} Antworten)</span></div><div><b>${pct(rate(old))}</b><span class="mute">Fehler bei Altem (${old[0] + old[1]} Antworten)</span></div></div>${act.length ? chart(pts(l => [proz(l.age[0]), proz(plus([l.age[1], l.age[2], l.age[3]]))]), [['Neues', 1], ['Altes', 2]], { max: 100, unit: ' %' }) : leer}
    <h3 style="margin-top:18px">Wie viel sitzt nach ein paar Tagen?</h3>${['Am selben Tag', 'Nach 1 bis 2 Tagen', 'Nach 3 bis 6 Tagen', 'Nach einer Woche und mehr'].map((n, i) => { const a = plus(L.map(l => l.age[i])), r = rate(a); return meter(n, r === null ? null : Math.round(100 - r * 100), `${a[0] + a[1]} Antworten`); }).join('')}<p class="mute">Prozent richtig</p></section>
    <section><h2>Fehlerquote im Verlauf</h2><div class="jump">${[['', 'Alle'], ...Object.entries(SK).map(([k, v]) => [k, v[0]])].map(([k, n]) => `<button class="chip" data-fs="${k}" aria-pressed="${k === stSk}">${n}</button>`).join('')}</div>${act.length ? chart(pts(l => [proz(stSk ? l.sk[stSk] : plus(Object.values(l.sk)))]), [['Fehler', 2]], { max: 100, unit: ' %' }) : leer}</section>
    <section><h2>Zeit pro Tag</h2>${chart(zeit, [['Lernzeit', 1]], { unit: ' min', bar: true })}</section>
    <section><h2>Zeit pro Kurs</h2>${ku.length ? `${ku.length > 1 ? chart(ku.slice(-25).map(k => [`${kd(k.d)} ${k.n}`, [r1(k.s / 60)]]), [['Dauer', 1]], { unit: ' min' }).replace(/(<text x="(?:34|328)" y="163"[^>]*>)[^<]*/g, (m, a) => a + (a.includes('end') ? 'zuletzt' : 'früher')) : ''}<div class="scroll"><table class="tk"><thead><tr><th>Art</th><th>Anzahl</th><th>Dauer</th><th>Je Frage</th><th>Fehler</th></tr></thead><tbody>${arten.map(([a, n, s, p, f]) => `<tr><td>${a}</td><td>${n}</td><td>${de1(r1(s / 60))} min</td><td>${Math.round(p)} s</td><td>${pct(rate(f))}</td></tr>`).join('')}</tbody></table></div><p class="mute">Dauer und Zeit je Frage im Mittel.</p><h3 style="margin-top:18px">Zuletzt</h3>${ku.slice(-8).reverse().map(k => `<div class="rec"><span>${esc(k.n)}</span><b>${de1(r1(k.s / 60))} min</b><small>${kd(k.d)}, ${k.x ? `${pct((k.x - k.o) / k.x)} Fehler` : 'ohne Aufgaben'}</small></div>`).join('')}` : '<p class="mute">Schließ einen Kurs ab, dann steht hier, wie lange du gebraucht hast.</p>'}</section>
    <section><h2>Fehler nach Thema</h2><p class="mute">Fehlerquote in Prozent, seit Beginn der Aufzeichnung. Je kräftiger, desto mehr Fehler. Tippe ein Thema an, um es zu üben.</p>${th.length ? `<div class="scroll"><table class="tk ht"><thead><tr><th>Thema</th><th>Verst.</th><th>Schr.</th><th>Hören</th><th>Sätze</th></tr></thead><tbody>${th.map(([t]) => `<tr data-tm="${t.id}"><td><button>${t.name}</button></td>${['v', 's', 'h', 'b'].map(k => cell(t.id === 'gram' && k === 'b' ? plus([S.tst.gram.b, S.tst.gram.g]) : S.tst[t.id][k])).join('')}</tr>`).join('')}</tbody></table></div>` : leer}</section>
    <section><h2>Deine schwierigsten Wörter</h2>${hard.length ? `${hard.map(w => { const x = S.wst[w.id], [o, n] = plus([x.v, x.s, x.h]); return `<div class="new"><span><b lang="lt">${esc(w.lt)}</b>${esc(w.de)}<small class="mute" style="display:block">${n} von ${o + n} falsch</small></span>${sayBtn(w.lt)}</div>`; }).join('')}<button class="big" id="hd">Genau diese üben</button>` : '<p class="mute">Noch kein Wort, das dir Mühe macht.</p>'}</section>
    <section><h2>Dein Wortschatz wächst</h2>${chart(D.filter(d => S.log[d].k).map(d => [kd(d), [S.log[d].k[0], S.log[d].k[1]]]), [['Begonnen', 1], ['Gefestigt', 2]])}</section>
    <section><h2>Vokabeltests</h2>${S.tests.length ? `${S.tests.length > 1 ? chart(S.tests.slice(-20).map(t => [`${tDat(t)} ${t.u}`, [t.p]]), [['Punkte', 1]], { max: 100, idx: true }) : ''}${S.tests.map(testRow).reverse().slice(0, 5).join('')}` : '<p class="mute">Noch kein Test gemacht.</p>'}<button class="big ghost" id="vt2">Zum Vokabeltest</button></section></div>`;
  $('#x').onclick = leave; $('#vt2').onclick = testPage; $('#hd')?.addEventListener('click', () => run([...hard.map(w => ({ t: 'pick', w, dir: 'lt' })), ...shuffle(hard).map(w => ({ t: 'type', w }))], ses => finish(ses, 'Schwieriges geübt', true), { a: 'Fehler üben', n: 'Schwierige Wörter' }));
  const re = f => { const y = scrollY; f(); statPage(); scrollTo(0, y); }; view.querySelectorAll('[data-zr]').forEach(b => b.onclick = () => re(() => { stTage = +b.dataset.zr; })); view.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => re(() => { stSk = b.dataset.fs; }));
  view.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => testView(+b.dataset.ti));
  view.querySelectorAll('[data-tm]').forEach(b => b.onclick = () => { const t = b.dataset.tm; t === 'gram' ? startKurs({ id: 'g', n: 'Grammatik festigen', q: () => [...formen(8), ...regeln(4)] }) : t === 'txt' ? toast('Neue Texte findest du unter Lernen.') : startKurs({ id: 't' + t, n: TN[t], q: () => kurs([t], 12, [], 3) }); }); };

// ---------- Tägliche Story ----------
const noon = d => new Date(d + 'T12:00'), dayAdd = (d, n) => { const x = noon(d); x.setDate(x.getDate() + n); return [x.getFullYear(), String(x.getMonth() + 1).padStart(2, '0'), String(x.getDate()).padStart(2, '0')].join('-'); };
const dayDiff = (a, b) => Math.round((noon(b) - noon(a)) / 864e5), ST0 = '2026-12-24';
const hash = t => { let h = 7; for (const c of t) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; h ^= h >>> 13; return Math.imul(h, 1274126177) >>> 0; };
const timeTo = d => Object.entries(S.time).reduce((a, [k, s]) => k <= d ? a + s : a, 0);
// Vergleich zu einer Dauer: was zeitlich passt und in den Tagen davor noch nicht dran war
const pickZ = (t, key, used) => { const all = ZEITEN.filter(z => z.lo <= t && t <= z.hi), no = key.endsWith('a') ? /einheit|gerade|unterwegs|runde\b|Stück/i : /insgesamt|gesamte|inzwischen/i, fit = all.filter(z => !no.test(z.t)), c = (fit.length ? fit : all).sort((a, b) => hash(a.id + key) - hash(b.id + key)); return c.find(z => !used.has(z.id)) || c[0]; };
const zeitFuer = (d, t, art) => { const used = new Set(); Object.keys(S.time).filter(k => k < d).sort().slice(-12).forEach(k => { const a = pickZ(S.time[k], k + 'd', used); if (a) used.add(a.id); const b = pickZ(timeTo(k), k + 'a', used); if (b) used.add(b.id); });
  if (art === 'd') return pickZ(t, d + 'd', used); const h = pickZ(S.time[d] || 0, d + 'd', used); if (h) used.add(h.id); return pickZ(t, d + 'a', used); };
// Nach wie vielen Minuten wechselt der Vergleich?
const bisNeu = (d, t, art) => { const id = zeitFuer(d, t, art)?.id; for (let m = 1; m <= 600; m++) if (zeitFuer(d, t + m * 60, art)?.id !== id) return m; return 0; };
// Tageslänge in Vilnius in Minuten, Sonnenrand am Horizont mit Lichtbrechung
const tagLang = d => { const x = noon(d), n = (x - new Date(x.getFullYear(), 0, 1, 12)) / 864e5, g = 2 * Math.PI / 365 * n, R = Math.PI / 180, dec = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g), la = 54.69 * R; return Math.acos((Math.sin(-.833 * R) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec))) / R * 8; };
const hm = m => `${Math.floor(Math.round(m) / 60)} h ${Math.round(m) % 60} min`;
const quelle = q => q ? `<a class="src" href="${q[1]}" target="_blank" rel="noopener">Quelle: ${esc(q[0])}</a>` : '';
const storyPage = (d = day()) => { if (!document.hidden) tick(); hush(); const jetzt = d === day(), rest = dayDiff(d, S.ziel), td = S.time[d] || 0, all = timeTo(d), c = S.cnt[d] || {}, gz = n => n.toLocaleString('de-DE', { maximumFractionDigits: 1, minimumFractionDigits: n < 10 ? 1 : 0 });
  if (jetzt && S.stSeen !== d) { S.stSeen = d; save(); }
  const P = [], big = (k, z, t = '') => `<p class="k">${k}</p><div class="z ${/[A-Za-zÀ-ž]{9}/.test(z) || z.length > 16 ? 'w' : ''}">${z}</div>${t}`, total = Math.max(1, dayDiff(ST0, S.ziel)), done = Math.min(total, Math.max(0, dayDiff(ST0, d)));
  // 1 Countdown
  const re = REST.filter(x => x.n === rest), kal = KALENDER.find(k => k.d === d.slice(5));
  P.push(rest > 0 ? big(jetzt ? 'Noch' : `${nice(d).replace('am ', 'Am ')} waren es noch`, days(rest), `<p class="u">bis zur ${GS}</p>${total <= 40 ? `<div class="pts2" role="img" aria-label="${done} von ${total} Tagen geschafft">${Array.from({ length: total }, (_, i) => `<i class="${i < done ? 'f' : i === done ? 'h' : ''}"></i>`).join('')}</div>` : ''}${re.length ? `<p class="k">Was in dieser Zeit so alles passiert</p>${re.slice(0, 2).map(x => `<p>${x.t.join(' ')}</p>${quelle(x.src)}`).join('')}` : ''}`)
    : rest === 0 ? big('Heute ist es so weit', GS, re.slice(0, 2).map(x => `<p>${x.t.join(' ')}</p>${quelle(x.src)}`).join('')) : big(`Die ${GS} war`, `vor ${n2(-rest)}`, '<p>Hoffentlich hat dein Litauisch Eindruck gemacht. Ein neues Ziel stellst du unter Fortschritt, Einstellungen ein.</p>'));
  // 2 Zeit am Tag
  const last = Object.keys(S.time).filter(k => k < d && S.time[k] >= 60).sort().pop(), use = td >= 60 ? d : last, tt = use && S.time[use];
  if (tt) { const z = zeitFuer(use, tt, 'd'), m = jetzt && use === d ? bisNeu(d, tt, 'd') : 0; P.push(big(use === d ? (jetzt ? 'Heute gelernt' : 'An diesem Tag gelernt') : `Heute ist noch alles offen. ${use === dayAdd(d, -1) ? 'Gestern' : nice(use).replace('am ', 'Am ')} waren es`, dur(tt), `${z ? `<p class="v">${z.t}</p>${quelle(z.src)}` : ''}${m ? `<p class="n">Lern noch etwa ${m} min, dann steht hier etwas Neues.</p>` : ''}`)); }
  else P.push(big('Heute gelernt', 'noch nichts', '<p>Schon ab einer Minute wartet hier jeden Tag eine Überraschung.</p>'));
  // 3 Gesamtzeit
  if (all >= 60) { const z = zeitFuer(d, all, 'a'), f = all / 5400, w = Math.min(12, Math.floor(f)), m = jetzt ? bisNeu(d, all, 'a') : 0; P.push(big('Insgesamt', dur(all), `${z ? `<p class="v">${z.t}</p>${quelle(z.src)}` : ''}<p class="k">Der Fußball-Zähler</p><p class="ball">${'⚽'.repeat(w)}${f < 1 ? '⚽' : ''} <b>${gz(f)}</b> ${gz(f) === '1,0' ? 'Match' : 'Matches'} zu 90 Minuten</p>${m && m <= 240 ? `<p class="n">In ${m} min gibt es einen neuen Vergleich.</p>` : ''}`)); }
  // 4 Gelernt
  const upTo = o => Object.values(o).filter(x => x && x <= d).length, neu = o => Object.values(o).filter(x => x === d).length, worte = Object.entries(S.cnt).reduce((a, [k, v]) => k <= d ? a + (v.w || 0) : a, 0), W = jetzt ? known().length : worte;
  const reihe = [['Wörter', W, c.w || 0], ['Lektionen', typeof Object.values(S.done)[0] === 'string' ? upTo(S.done) : LESSONS.filter(l => S.done[l.id]).length, typeof Object.values(S.done)[0] === 'string' ? neu(S.done) : 0], ['Grammatikkapitel', upTo(S.gram), neu(S.gram)], ['Lese- und Hörtexte', upTo(S.texts), neu(S.texts)], ['Artikel', [S.topics, S.geo, S.today, S.stories].reduce((a, o) => a + upTo(o), 0), [S.topics, S.geo, S.today, S.stories].reduce((a, o) => a + neu(o), 0)], ['Gespräche', upTo(S.phr), neu(S.phr)]].filter(x => x[1]);
  const zu = shuffle(known().filter(w => canSay(w.lt))).slice(0, 4);
  P.push(big('Das kannst du schon', some(W, 'Wort', 'Wörter'), `<div class="lst">${reihe.slice(1).map(([n, v, x]) => `<p><b>${num(v)}</b> ${n}${x ? ` <em>+${x} ${jetzt ? 'heute' : 'an diesem Tag'}</em>` : ''}</p>`).join('')}${c.w ? `<p><em>+${c.w} neue Wörter ${jetzt ? 'heute' : 'an diesem Tag'}</em></p>` : ''}</div>${zu.length ? `<p class="k">Weißt du die noch?</p><div class="wd2">${zu.map(w => `<button data-say="${esc(w.lt)}" data-de="${esc(w.de)}" lang="lt">${esc(w.lt)}</button>`).join('')}</div>` : ''}`));
  if (known().length >= 4) { const L = S.log[d], a = L && rate(plus([L.age[1], L.age[2], L.age[3]])), n = L ? rate(L.age[0]) : null, sw = Object.keys(SK).filter(k => score(k) !== null).sort((x, y) => score(x) - score(y))[0]; P.push(big(jetzt ? 'Dein Rückblick' : 'So lief es an diesem Tag', jetzt ? (S.dly === d ? 'geschafft' : 'Was sitzt noch?') : pct(L ? rate(plus(Object.values(L.sk))) : null) + ' Fehler', `${jetzt ? '<p>Rund 20 Aufgaben aus allem, was du bisher gelernt hast, auch von den ersten Tagen. Was dir schwerfällt, kommt öfter.</p>' : ''}${a !== null && a !== undefined || n !== null ? `<div class="lst"><p><b>${pct(n)}</b> Fehler bei Neuem</p><p><b>${pct(a ?? null)}</b> Fehler bei Altem</p></div>` : ''}${jetzt && sw && score(sw) < 95 ? `<p class="n">Dein schwächstes Gebiet ist gerade: ${SK[sw][0]}, ${score(sw)} von 100.</p>` : ''}${jetzt ? `<button class="hor voll" id="wdh">${S.dly === d ? 'Noch eine Runde' : 'Rückblick starten'}</button>` : ''}`)); }
  // 5 Wie lange dauert eine Sprache?
  const sp = SPRACHE[((dayDiff(ST0, d) % SPRACHE.length) + SPRACHE.length) % SPRACHE.length]; if (sp) { const p = all / 3600 / sp.std * 100; P.push(big('Wie lange dauert eine Sprache?', `${num(sp.std)} h`, `<p>${sp.t}</p>${quelle(sp.src)}<div class="bar"><i style="width:${Math.min(100, Math.max(1, p))}%"></i></div><p class="n">Du hast ${dur(all)}, das sind ${p < 10 ? gz(Math.max(.1, p)) : Math.round(p)} %.</p>`)); }
  // 6 Litauen an diesem Tag
  const tl = tagLang(d), dz = tagLang(S.ziel) - tl; P.push(big(kal ? 'Heute in Litauen' : 'Licht in Vilnius', kal ? kal.titel : hm(tl), `${kal ? `<p>${kal.t}</p>${quelle(kal.src)}<div class="sz"><button data-say="${esc(kal.lt)}" lang="lt">${esc(kal.lt)} ${ICON}</button><small>${kal.de}</small></div>` : ''}<p class="n">In Vilnius ist es ${hm(tl)} lang Tag.${rest > 0 && dz > 0 ? ` Bis zum ${+S.ziel.slice(8)}.${+S.ziel.slice(5, 7)}. kommen ${Math.round(dz)} Minuten Licht dazu.` : ''}</p>`));
  // 7 Satz des Tages
  const sa = SAETZE[rest >= 0 && rest < SAETZE.length ? SAETZE.length - 1 - rest : ((dayDiff(ST0, d) % SAETZE.length) + SAETZE.length) % SAETZE.length]; P.push(`<p class="k">Dein Satz für die Surprise</p><div class="z s" lang="lt">${sa[0]}</div><p class="u">${sa[1]}</p>${canSay(sa[0]) ? `<button class="hor" data-say="${esc(sa[0])}">${ICON} Anhören</button>` : ''}<p class="n">Sprich ihn heute dreimal laut nach. ${rest > 0 ? 'Bis zum großen Tag kommt jeden Tag einer dazu.' : ''}</p>`);
  // 8 Ausblick
  const st = stage(), nx = STAGES[st + 1], wo = [0, 1, 2, 3, 4, 5, 6].map(i => S.time[dayAdd(d, -i)]).filter(Boolean), schnitt = wo.length ? wo.reduce((a, b) => a + b, 0) / wo.length : 0, fr = []; for (let i = 1; i <= 30 && dayAdd(d, -i) >= ST0; i++) fr.push(dayAdd(d, -i));
  P.push(`<p class="k">Dein Weg</p>${legSvg(st, true)}<p>Level ${st + 1}: <b lang="lt">${STAGES[st][0]}</b>${nx ? `, noch ${num(Math.ceil(nx[3] - S.tok))} Tokens bis <span lang="lt">${nx[0]}</span>` : ''}</p>${jetzt && rest > 0 && schnitt >= 60 ? `<p>Lernst du weiter ${dur(schnitt)} am Tag, hast du bis zum großen Tag <b>${dur(all + schnitt * rest)}</b> geschafft.</p>` : ''}<button class="hor voll" id="fertig">${jetzt ? 'Jetzt weiterlernen' : 'Zurück'}</button>${jetzt && fr.length ? `<details><summary>Frühere Storys</summary><div class="fr">${fr.map(f => `<button data-st="${f}">${+f.slice(8)}.${+f.slice(5, 7)}.</button>`).join('')}</div></details>` : ''}`);
  let i = 0; const paint = () => { hush(); view.innerHTML = `<div class="recap f${i % 4}"><div class="seg2" aria-hidden="true">${P.map((_, n) => `<i class="${n <= i ? 'f' : ''}"></i>`).join('')}</div><button id="x" aria-label="Story schließen">×</button><div class="blatt" aria-live="polite">${P[i]}</div><div class="nav"><button id="sb" ${i ? '' : 'disabled'} aria-label="Zurück">‹</button><span>${i + 1} / ${P.length}</span><button id="sn" ${i < P.length - 1 ? '' : 'disabled'} aria-label="Weiter">›</button></div></div>`; scrollTo(0, 0);
    $('#x').onclick = leave; $('#sb').onclick = () => go(-1); $('#sn').onclick = () => go(1); if ($('#fertig')) $('#fertig').onclick = leave; if ($('#wdh')) $('#wdh').onclick = startDaily; };
  const go = n => { if (i + n < 0 || i + n >= P.length) return; i += n; paint(); };
  paint(); const w = $('.recap').parentNode; w.onclick = e => { const s = e.target.closest('.recap'); if (!s) return; const f = e.target.closest('[data-st]'); if (f) return storyPage(f.dataset.st); const q = e.target.closest('[data-de]'); if (q) { q.classList.toggle('de'); q.textContent = q.classList.contains('de') ? q.dataset.de : q.dataset.say; return; } if (e.target.closest('button,a,summary,details')) return; go(e.clientX < innerWidth * .3 ? -1 : 1); }; };
const n2 = n => n === 1 ? 'einem Tag' : n + ' Tagen';
const storyCard = () => { const r = dayDiff(day(), S.ziel); return `<button class="stc" id="stc"><span class="ring ${S.stSeen === day() ? '' : 'neu'}">${r > 0 ? r : '★'}</span><span><b>Deine Story für heute</b><small>${r > 0 ? `Noch ${days(r)} bis zur ${GS}` : r === 0 ? `Heute ist die ${GS}` : 'Dein Tag in Zahlen'}</small></span></button>`; };

// ---------- Geografie: Karte zum Durchklicken ----------
const KINDS_O = { stadt: 'Städte', kueste: 'Küste', burg: 'Burgen und Schlösser', natur: 'Natur', kultur: 'Kultur', ski: 'Skigebiete' };
const KIND1 = { stadt: 'Stadt', kueste: 'Küste', burg: 'Burg oder Schloss', natur: 'Natur', kultur: 'Kultur', ski: 'Skigebiet' };
const avg = a => a.reduce((x, y) => x + y, 0) / a.length, de1 = n => String(n).replace('.', ',').replace('-', '−');
const midOf = x => typeof x === 'number' ? x : typeof x === 'string' && x.match(/\d+/g) ? avg(x.match(/\d+/g).map(Number)) : NaN;
// Einfärben: Name, Wert je Bezirk, Einheit, Farbe für viel
const LAYERS = { ry: ['Regen', b => b.klima.rYear, 'mm im Jahr', '#1f6fa8'], sun: ['Sonne', b => Math.round(midOf(b.klima.sun)), 'Sonnenstunden im Jahr', '#e39a12'], win: ['Winter', b => +avg([b.klima.t[11], b.klima.t[0], b.klima.t[1]]).toFixed(1), '°C im Mittel, Dezember bis Februar', '#5a4fb0'], som: ['Sommer', b => +avg(b.klima.t.slice(5, 8)).toFixed(1), '°C im Mittel, Juni bis August', '#c8402a'], pop: ['Einwohner', b => Math.round(b.pop / b.area), 'Menschen je km²', '#2f7a46'] };
const LAYER_OK = Object.entries(LAYERS).filter(([, l]) => BEZIRKE.every(b => typeof l[1](b) === 'number' && !Number.isNaN(l[1](b))));
const VB = [-6, -2, 356, 266], boxOf = z => { const b = BEZIRKE.find(x => x.id === z); if (!b) return VB; const [x0, y0, x1, y1] = b.box, p = 14; let w = x1 - x0 + 2 * p, h = y1 - y0 + 2 * p; const f = VB[2] / VB[3]; if (w / h < f) w = h * f; else h = w / f; return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h]; };
const keyGo = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.dispatchEvent(new MouseEvent('click', { bubbles: true })); } };
const geoSvg = () => `<svg class="gmap" viewBox="${VB.join(' ')}" role="group" aria-label="Karte der zehn Bezirke Litauens">${BEZIRKE.map(b => `<path class="bz" data-z="${b.id}" d="${b.d}" tabindex="0" role="button" aria-label="Bezirk ${b.name}"/>`).join('')}<g class="nm">${BEZIRKE.map(b => `<text x="${b.c[0]}" y="${b.c[1] + 4}" text-anchor="middle">${b.name}</text>`).join('')}</g><g class="pts"></g></svg>`;
const bi = (de, lt) => de.map((t, i) => { const l = lt?.[i]; return !l || S.lang === 'de' ? `<p>${t}</p>` : `<div class="para">${sayBtn(l)}<p lang="lt">${l}</p>${S.lang === '2' ? `<p class="mute">${t}</p>` : `<button class="chip" data-tr>Übersetzung</button><p class="mute" hidden>${t}</p>`}</div>`; }).join('');
const MON = [...'JFMAMJJASOND'];
const klimaFig = (b, k) => { const X = i => 20 + i * 27.5, Y = t => 84 - (t + 8) / 30 * 74, top = Math.max(100, ...k.r), H = v => v / top * 62;
  return `<figure class="fig"><h3>Klima in ${k.station}</h3><svg viewBox="0 0 342 206" class="kl" role="img" aria-label="Klimadiagramm ${k.station}"><line x1="6" x2="336" y1="${Y(0)}" y2="${Y(0)}" class="nul"/><polyline points="${k.t.map((t, i) => X(i) + ',' + Y(t).toFixed(1)).join(' ')}"/>${k.t.map((t, i) => `<circle cx="${X(i)}" cy="${Y(t).toFixed(1)}" r="3"/><text x="${X(i)}" y="${(Y(t) - 8).toFixed(1)}">${de1(t)}</text><rect x="${X(i) - 9}" y="${(184 - H(k.r[i])).toFixed(1)}" width="18" height="${H(k.r[i]).toFixed(1)}" rx="3"/><text x="${X(i)}" y="${(180 - H(k.r[i])).toFixed(1)}">${Math.round(k.r[i])}</text><text x="${X(i)}" y="200">${MON[i]}</text>`).join('')}</svg><figcaption><small>Linie: Mitteltemperatur in °C. Balken: Niederschlag in mm. Zeitraum ${k.period}.</small></figcaption></figure>`; };
const windRose = ds => ds?.length ? `<svg viewBox="0 0 100 100" class="rose" role="img" aria-label="Wind aus ${ds.join(' und ')} Grad"><circle cx="50" cy="50" r="33"/>${[['N', 50, 13], ['O', 92, 54], ['S', 50, 97], ['W', 8, 54]].map(([t, x, y]) => `<text x="${x}" y="${y}">${t}</text>`).join('')}${ds.map(d => ds.length > 1 ? `<path d="M50 48l-7-12h4V20h6v16h4z" transform="rotate(${d} 50 50)"/>` : `<path d="M50 22l10 16h-6v34h-8V38h-6z" transform="rotate(${d + 180} 50 50)"/>`).join('')}</svg>` : '';
const klima = b => { const k = b.klima, v = (n, x, u) => x === null || x === undefined ? '' : `<div><b class="${typeof x === 'string' && x.includes('bis') ? 'rng' : ''}">${typeof x === 'number' ? x.toLocaleString('de-DE') : x}${u ? ' ' + u : ''}</b><span class="mute">${n}</span></div>`, nt = Object.entries(k.notes || {}).map(([a, t]) => `<li><b>${{ station: 'Station', sun: 'Sonne', fog: 'Nebel', thunder: 'Gewitter', wind: 'Wind' }[a] || a}:</b> ${t}</li>`);
  return `<section><h2>Klima</h2>${klimaFig(b, k)}<div class="nums">${v('Jahresmittel', de1(k.tYear) + ' °C')}${v('Niederschlag im Jahr', k.rYear, 'mm')}${v('Sonnenstunden im Jahr', k.sun)}${k.fog === null ? v('Nebeltage im Jahr in ganz Litauen, für die Station fehlt ein Wert', '41 bis 105') : v('Nebeltage im Jahr', k.fog)}${v('Tage mit Schneedecke', k.snow)}${v('Gewittertage', k.thunder)}</div>
    ${k.wind ? `<div class="wd">${windRose(k.windDegs || [k.windDeg])}<p><b>Wind meist aus ${k.wind}</b>${k.windMs ? `<br><span class="mute">im Mittel ${de1(k.windMs)} m/s</span>` : ''}</p></div>` : ''}
    <div class="sea">${[['Winter', 'winter', 'Winter', '❄'], ['Frühling', 'spring', 'Spring', '❀'], ['Sommer', 'summer', 'Summer', '☀'], ['Herbst', 'autumn', 'Autumn', '🍂']].map(([n, a, l, i]) => k[a] ? `<div><h3><span aria-hidden="true">${i}</span> ${n}</h3>${bi([k[a]], [k['lt' + l]])}</div>` : '').join('')}</div>
    ${k.extra ? `<p class="tip">${k.extra}</p>` : ''}${nt.length ? `<details style="margin-top:12px"><summary>Woher die Werte kommen</summary><ul class="nt">${nt.join('')}</ul></details>` : ''}</section>`; };
const ART = { klaipeda: ['k1', 'k2'], nida: ['k3'], juodkrante: ['k4'], medininkai: ['geo2'], plateliai: ['geo7'], kaunas: ['s1'] };
const PICS_O = { vilnius: ['vilnius-skyline', 'gediminas-tower'], trakai: ['trakai'], medininkai: ['ort-medininkai', 'aukstojas'], kaunas: ['nemunas-kaunas', 'kaunas-modernism'], klaipeda: ['klaipeda-old-town', 'meridianas'], nida: ['nida-dunes', 'nida-houses'], juodkrante: ['hill-of-witches'], palanga: ['palanga-pier'], 'kryziu-kalnas': ['hill-of-crosses'], plateliai: ['ort-plateliai', 'plokstine'] };
const findArt = id => { for (const [n, g] of TOPICS.entries()) { const i = g.items.findIndex(x => x.id === id); if (i >= 0) return [g.items[i], n * 9 + i + 100, S.topics]; } const i = GEO.findIndex(x => x.id === id); return [GEO[i], i + 80, S.geo]; };
// Ortsnamen so setzen, dass sie einander und die Punkte möglichst nicht verdecken
const labels = (list, k, [vx, vy, vw, vh]) => { const P = list.map(x => { const [px, py] = onMap(x.lon, x.lat); return { x, px, py }; }).sort((a, b) => a.py - b.py), used = P.map(p => [p.px - 6 * k, p.py - 6 * k, p.px + 6 * k, p.py + 6 * k]);
  return P.map((p, i) => { const w = p.x.lt.length * 7.4 * k, h = 13 * k; let best = null;
    [[10, 5, 'start'], [-10, 5, 'end'], [0, -10, 'middle'], [0, 20, 'middle'], [8, -6, 'start'], [-8, -6, 'end'], [8, 16, 'start'], [-8, 16, 'end']].forEach(([dx, dy, a], n) => { const tx = p.px + dx * k, ty = p.py + dy * k, x0 = tx - (a === 'end' ? w : a === 'middle' ? w / 2 : 0), b = [x0, ty - h * .85, x0 + w, ty + h * .2];
      let c = n * .02 * h * h + Math.max(0, vx - b[0], b[2] - vx - vw, vy - b[1], b[3] - vy - vh) * h * 9; used.forEach((u, m) => { if (m !== i) c += Math.max(0, Math.min(b[2], u[2]) - Math.max(b[0], u[0])) * Math.max(0, Math.min(b[3], u[3]) - Math.max(b[1], u[1])); }); if (!best || c < best.c) best = { c, tx, ty, a, b }; });
    used.push(best.b); return { ...p, ...best }; }); };
const geoPage = (z0 = '', o0 = '') => { let z = z0, o = o0, layer = '', kind = '', raf = 0; hush();
  view.innerHTML = `<div class="ses geo"><div class="top"><button id="x" aria-label="Schließen">×</button><div class="crumb" id="cr"></div></div>${geoSvg()}<div id="gp"></div></div>`; $('#x').onclick = leave; scrollTo(0, 0);
  const svg = $('.gmap'), pts = $('.pts'); let cur = [...VB];
  const zoom = to => { cancelAnimationFrame(raf); const from = [...cur], t0 = performance.now(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden; const step = t => { const p = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 450)), e = 1 - (1 - p) ** 3; cur = from.map((v, i) => v + (to[i] - v) * e); svg.setAttribute('viewBox', cur.map(v => v.toFixed(2)).join(' ')); if (p < 1 && svg.isConnected) raf = requestAnimationFrame(step); }; if (calm) step(0); else raf = requestAnimationFrame(step); };
  const visit = (id, n) => { if (!S.map[id]) { S.map[id] = day(); gain('m-' + id, n, true); save(); } };
  const seg = () => `<div class="seg" role="group" aria-label="Sprache des Textes">${[['de', 'Deutsch'], ['lt', 'Lietuviškai'], ['2', 'Beide']].map(([k, n]) => `<button data-lang="${k}" aria-pressed="${S.lang === k}">${n}</button>`).join('')}</div>`;
  const srcs = a => a?.length ? `<p class="mute" style="margin-top:20px">Quellen: ${a.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${n}</a>`).join(', ')}</p>` : '';
  const ortRow = x => `<button class="lesson" data-o="${x.id}">${thumb((PICS_O[x.id] || ['ort-' + x.id])[0], '')}<span><b lang="lt">${x.lt}</b><small>${KIND1[x.kind]}</small></span><span class="chip">${S.map[x.id] ? 'Besucht' : ''}</span></button>`;
  const paint = () => { const b = BEZIRKE.find(x => x.id === z), t = ORTE.find(x => x.id === o), k = boxOf(z)[2] / VB[2]; svg.classList.toggle('in', !!b); svg.classList.toggle('lay', !!layer && !b);
    const L = !b && layer ? LAYERS[layer] : null, vals = L ? BEZIRKE.map(L[1]) : [], lo = Math.min(...vals), hi = Math.max(...vals);
    svg.querySelectorAll('.bz').forEach(p => { const x = BEZIRKE.find(y => y.id === p.dataset.z); p.classList.toggle('on', x.id === z); p.classList.toggle('been', !!S.map[x.id]); p.style.fill = L ? `color-mix(in srgb,${L[3]} ${Math.round(18 + (L[1](x) - lo) / (hi - lo || 1) * 72)}%,#fff)` : ''; });
    if (b) svg.insertBefore(svg.querySelector(`[data-z="${z}"]`), svg.querySelector('.nm'));
    svg.querySelectorAll('.nm text').forEach((e, i) => { const x = BEZIRKE[i]; e.innerHTML = L ? `<tspan x="${x.c[0]}" dy="-3">${x.name}</tspan><tspan x="${x.c[0]}" dy="14" class="val">${de1(L[1](x))}</tspan>` : x.name; });
    const list = b ? ORTE.filter(x => x.reg === z) : kind ? ORTE.filter(x => x.kind === kind) : []; svg.classList.toggle('dots', !!list.length); 
    pts.innerHTML = labels(list, k, boxOf(z)).map(({ x, px, py, tx, ty, a }) => { const on = x.id === o; return `<g class="pt ${on ? 'on' : ''}" data-o="${x.id}" tabindex="0" role="button" aria-label="${x.lt}"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${(16 * k).toFixed(1)}" class="hit"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${((on ? 8 : 5) * k).toFixed(1)}" style="stroke-width:${(2 * k).toFixed(2)}"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${a}" style="font-size:${(13 * k).toFixed(2)}px;stroke-width:${(4 * k).toFixed(2)}px">${x.lt}</text></g>`; }).join('');
    $('#cr').innerHTML = `<button data-up="0" ${b ? '' : 'aria-current="page"'}>Litauen</button>${b ? `<span>›</span><button data-up="1" ${t ? '' : 'aria-current="page"'}>${b.name}</button>` : ''}${t ? `<span>›</span><button aria-current="page">${t.lt}</button>` : ''}`;
    const gp = $('#gp');
    if (t) { visit(t.id, TOK.ort); const im = PICS_O[t.id] || ['ort-' + t.id];
      gp.innerHTML = `<h1><span lang="lt">${t.lt}</span> ${sayBtn(t.lt)}</h1><p class="mute">${KIND1[t.kind]}, Bezirk ${b.name}${t.pop ? `, ${t.pop.toLocaleString('de-DE')} Einwohner (${t.popYear})` : ''}</p>${pic(im[0])}${seg()}${bi(t.text, t.ltText)}${im[1] ? pic(im[1]) : ''}<section><h2>Das solltest du sehen</h2>${t.see.map(([l, d]) => `<div class="new"><span><b lang="lt">${l}</b>${d}</span>${sayBtn(l)}</div>`).join('')}</section>${t.wx ? `<section><h2>Wetter vor Ort</h2><p class="tip">${t.wx}</p></section>` : ''}
        ${ART[t.id] ? `<section><h2>Mehr dazu</h2>${ART[t.id].map(a => `<button class="lesson" data-a="${a}">${thumb(rich(findArt(a)[0]).img?.[0], '')}<span><b>${findArt(a)[0].title}</b><small>${findArt(a)[0].year}</small></span><span></span></button>`).join('')}</section>` : ''}${srcs([...t.src, ...(t.wx ? WX_SRC : [])])}<button class="big ghost" data-up="1" style="margin-top:22px">Zurück zum Bezirk ${b.name}</button>`; }
    else if (b) { visit(b.id, TOK.bez);
      gp.innerHTML = `<h1>Bezirk ${b.name}</h1><p class="mute"><span lang="lt">${b.lt}</span> ${sayBtn(b.lt)}</p><div class="nums"><div><b>${b.pop.toLocaleString('de-DE')}</b><span class="mute">Einwohner (${b.popYear})</span></div><div><b>${b.area.toLocaleString('de-DE')}</b><span class="mute">km²</span></div></div>${seg()}${bi(b.text, b.ltText)}<p class="tip">${b.tip}</p><section><h2>Orte zum Entdecken</h2>${ORTE.filter(x => x.reg === z).map(ortRow).join('')}</section>${klima(b)}${srcs([...b.src, ...(b.klima.src || [])])}<button class="big ghost" data-up="0" style="margin-top:22px">Zurück zur ganzen Karte</button>`; }
    else gp.innerHTML = `${L ? `<p class="lg"><b>${L[0]}:</b> ${de1(lo)} bis ${de1(hi)} ${L[2]}${layer === 'pop' ? '' : `<br><span class="mute">Je Bezirk zählt eine Messstation${layer === 'sun' ? '. Bei Alytus, Marijampolė, Panevėžys und Tauragė ist es die Mitte eines Kartenbereichs' : ''}.</span>`}</p>` : '<p class="lg">Tippe auf einen Bezirk.</p>'}<h3>Karte einfärben</h3><div class="jump" style="margin-top:8px">${[['', 'Aus'], ...LAYER_OK.map(([k, l]) => [k, l[0]])].map(([k, n]) => `<button class="chip" data-ly="${k}" aria-pressed="${layer === k}">${n}</button>`).join('')}</div><h3>Orte zeigen</h3><div class="jump" style="margin-top:8px">${[['', 'Aus'], ...Object.entries(KINDS_O).filter(([k]) => ORTE.some(x => x.kind === k))].map(([k, n]) => `<button class="chip" data-ki="${k}" aria-pressed="${kind === k}">${n}</button>`).join('')}</div>
      <button class="big" id="gq">Karten-Quiz: Findest du alle zehn?</button><section><h2>Sehenswürdigkeiten im ganzen Land</h2>${HIGHLIGHTS.map(([id, l, d]) => `<button class="lesson" data-o="${id}">${thumb((PICS_O[id] || ['ort-' + id])[0], '')}<span><b lang="lt">${l}</b><small>${d}</small></span><span class="chip">${S.map[id] ? 'Besucht' : ''}</span></button>`).join('')}</section>
      <section><h2>Alle Bezirke</h2>${BEZIRKE.map(x => `<button class="lesson g" data-zz="${x.id}"><span><b>${x.name}</b><small>${x.pop.toLocaleString('de-DE')} Einwohner</small></span><span class="chip">${S.map[x.id] ? 'Besucht' : ''}</span></button>`).join('')}</section><p class="mute" style="margin-top:18px">Ein Bezirk heißt auf Litauisch <span lang="lt">apskritis</span>. Kartengrenzen: <a href="https://www.geoboundaries.org/" target="_blank" rel="noopener">geoBoundaries</a>, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>, ODbL, vereinfacht.</p>`;
    fillPics(); };
  const go = (a, c) => { hush(); z = a; o = c; kind = z ? '' : kind; paint(); zoom(boxOf(z)); scrollTo(0, 0); };
  $('.geo').addEventListener('keydown', e => { const g = e.target.closest?.('.bz,.pt'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  $('.geo').addEventListener('click', e => { if (!e.target.isConnected || e.target.closest('.say')) return; const q = s => e.target.closest(s), a = q('[data-o]'), p = q('.bz'), l = q('[data-zz]'), up = q('[data-up]'), ly = q('[data-ly]'), ki = q('[data-ki]'), lg = q('[data-lang]'), tr = q('[data-tr]'), ar = q('[data-a]');
    if (a) go(ORTE.find(x => x.id === a.dataset.o).reg, a.dataset.o); else if (p) go(p.dataset.z === z && !o ? '' : p.dataset.z, ''); else if (l) go(l.dataset.zz, ''); else if (up) go(up.dataset.up === '1' ? z : '', '');
    else if (ly) { layer = ly.dataset.ly; paint(); } else if (ki) { kind = ki.dataset.ki; paint(); } else if (lg) { S.lang = lg.dataset.lang; save(); hush(); const y = scrollY; paint(); scrollTo(0, y); } else if (tr) { tr.nextElementSibling.hidden = false; tr.remove(); }
    else if (ar) { const [it, n, log] = findArt(ar.dataset.a), back = () => geoPage(z, o); article(it, n, log, back); $('#x').onclick = back; } else if (e.target.id === 'gq') geoQuiz(); });
  paint(); if (z) { cur = [...VB]; zoom(boxOf(z)); } };
const geoQuiz = () => { const q = shuffle(BEZIRKE); let i = 0, ok = 0, lock = false; hush(); scrollTo(0, 0);
  view.innerHTML = `<div class="ses geo quiz"><div class="top"><button id="x" aria-label="Schließen">×</button><div class="bar"><i id="qb"></i></div></div><div class="mute">Tippe auf den Bezirk</div><div class="word" id="qw" style="margin-bottom:10px"></div>${geoSvg()}<div class="foot" id="qf"></div></div>`; $('#x').onclick = () => geoPage();
  const ask1 = () => { lock = false; $('#qb').style.width = i / q.length * 100 + '%'; view.querySelectorAll('.bz').forEach(p => p.classList.remove('good', 'bad')); view.querySelectorAll('.nm text').forEach(t => t.classList.remove('see')); $('#qf').innerHTML = '';
    if (i === q.length) { gain('karte', TOK.quiz, !S.map.quiz); S.map.quiz = day(); save(); $('#qw').textContent = `${ok} von ${q.length} richtig`; view.querySelectorAll('.nm text').forEach(t => t.classList.add('see')); lock = true; $('#qf').innerHTML = '<button class="big" id="ag">Noch einmal</button><button class="big ghost" id="ok">Zur Karte</button>'; $('#ag').onclick = geoQuiz; $('#ok').onclick = () => geoPage(); return; }
    $('#qw').textContent = q[i].name; };
  view.querySelectorAll('.bz').forEach(p => { p.onkeydown = keyGo; p.onclick = () => { if (lock) return; lock = true; const good = p.dataset.z === q[i].id; if (good) ok++; else p.classList.add('bad'); view.querySelector(`[data-z="${q[i].id}"]`).classList.add('good'); view.querySelectorAll('.nm text')[BEZIRKE.indexOf(q[i])].classList.add('see');
    $('#qf').innerHTML = `<div class="fb ${good ? 'ok' : 'no'}" role="status"><b>${good ? 'Teisingai! Richtig.' : `Das war ${BEZIRKE.find(b => b.id === p.dataset.z).name}.`}</b></div><button class="big" id="go">Weiter</button>`; $('#go').onclick = () => { i++; ask1(); }; $('#qf').scrollIntoView({ block: 'end' }); }; });
  ask1(); };

// ---------- Geschichte ----------
const story = (i, done) => article({ ...LESSONS[i].story, id: LESSONS[i].id }, i, S.stories, done);
const rich = s => ({ ...s, ...(DEEP[s.id] || {}), ...(VIS[s.id] || {}), src: [...(s.src || []), ...(DEEP[s.id]?.src || [])] });
const article = (raw, i, log, done) => {
  const s = rich(raw), de = [...s.text, ...(s.more || [])], lt = s.lt ? [...s.lt, ...(s.ltMore || [])] : null, img = s.img || [], figs = s.fig || [], cut = s.text.length;
  hush(); view.innerHTML = `<article class="story"><header class="cover"><button id="x" aria-label="Schließen" style="font-size:28px;width:44px">×</button>${band(i)}<div class="year">${s.year}</div><h1 id="ti"></h1></header>
    <div class="pad">${lt ? `<div class="seg" role="group" aria-label="Sprache des Textes">${[['de', 'Deutsch'], ['lt', 'Lietuviškai'], ['2', 'Beide']].map(([k, n]) => `<button data-lang="${k}">${n}</button>`).join('')}</div><div class="play" id="pw" hidden><button class="big ghost" id="pl">Anhören</button>${slowBox()}</div>` : ''}<div class="txt" id="tx"></div>
    ${s.cards ? s.cards.map(c => `<div class="dish">${pic(c.img)}<h3><span lang="lt">${c.lt}</span> ${sayBtn(c.lt)}</h3><p class="mute">${c.de}</p><div class="hb"><span>Deine Note</span><i><u style="width:${c.score * 10}%"></u></i><b>${String(c.score).replace('.', ',')}</b></div><p>${c.text}</p>${c.s ? `<div class="sent"><button lang="lt">${c.s[0]}</button>${sayBtn(c.s[0])}<small class="mute">${c.s[1]}</small></div>` : ''}</div>`).join('') : ''}
    ${s.voc ? `<h2 style="margin:26px 0 12px">Wörter zum Thema</h2>${s.voc.map(([l, d]) => `<div class="new"><span><b lang="lt">${l}</b>${d}</span>${sayBtn(l)}</div>`).join('')}` : ''}
    ${s.src.length ? `<p class="mute" style="margin-top:20px">Quellen: ${s.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(', ')}</p>` : ''}<section><div id="qa"></div><button class="big" id="go" hidden>Weiter</button></section></div></article>`;
  const paint = () => { const l = lt ? S.lang : 'de'; hush(); $('#ti').textContent = l === 'lt' && s.ltTitle ? s.ltTitle : s.title; $('#ti').lang = l === 'lt' ? 'lt' : 'de';
    view.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
    const at = n => (n === 0 && img[0] ? pic(img[0]) : '') + (n === 2 && img[1] ? pic(img[1]) : '') + (n === cut && cut !== 2 && !img[2] ? '' : n === cut && img[2] ? pic(img[2]) : '') + (n === 1 && figs[0] ? fig(figs[0]) : '') + (n === cut && figs[1] ? fig(figs[1]) : '');
    $('#tx').innerHTML = de.map((t, n) => at(n) + (n === cut ? `<h2 class="deep">${l === 'lt' ? 'Daugiau apie tai' : 'Genauer hingeschaut'}</h2>` : '') + (l === 'de' ? `<p>${t}</p>` : `<div class="para" data-n="${n}">${sayBtn(lt[n])}<p lang="lt">${lt[n]}</p>${l === '2' ? `<p class="mute">${t}</p>` : `<button class="chip" data-tr>Übersetzung</button><p class="mute" hidden>${t}</p>`}</div>`)).join('') + figs.slice(2).map(fig).join('');
    const p = $('#pl'); if (p) { $('#pw').hidden = l === 'de' || !lt.every(canSay); p.textContent = 'Anhören'; } fillPics(); };
  const mark = n => { $('#pl').textContent = n >= 0 ? 'Stopp' : 'Anhören'; view.querySelectorAll('.para').forEach(e => e.classList.toggle('on', +e.dataset.n === n)); };
  paint(); scrollTo(0, 0); $('#x').onclick = leave; $('#go').onclick = done;
  $('.seg')?.addEventListener('click', e => { const b = e.target.closest('[data-lang]'); if (b) { S.lang = b.dataset.lang; save(); paint(); } });
  $('#pl')?.addEventListener('click', () => { if ($('#pl').textContent === 'Stopp') { hush(); mark(-1); } else speakAll(lt, mark); });
  $('#tx').onclick = e => { if (e.target.closest('.say')) return mark(-1); const b = e.target.closest('[data-tr]'); if (b) { b.nextElementSibling.hidden = false; b.remove(); } };
  ask([[s.q, ...s.a]], () => { const first = !log[s.id]; if (first) { log[s.id] = day(); addXp(10); } if (gain('a-' + s.id, TOK.art, first)) { count('a'); save(); } });
};
// Fragen direkt auf der Seite: so lange probieren, bis alles stimmt
const ask = (qs, done, sk) => { let open = qs.length; const seen = new Set();
  $('#qa').innerHTML = qs.map((q, n) => `<div data-q="${n}" style="margin-bottom:26px"><h3 style="margin-bottom:12px">${q[0]}</h3>${shuffle(q.slice(1)).map(a => `<button class="opt">${a}</button>`).join('')}</div>`).join('');
  $('#qa').onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const box = b.closest('[data-q]'); if (sk && !seen.has(box)) { seen.add(box); merke({ t: 'ask', sk, th: 'txt' }, b.textContent === qs[box.dataset.q][1]); }
    if (b.textContent === qs[box.dataset.q][1]) { b.classList.add('ok'); box.querySelectorAll('.opt').forEach(o => o.disabled = true); if (!--open) { done(); $('#go').hidden = false; $('#go').scrollIntoView({ block: 'end' }); } }
    else { b.classList.add('no'); b.disabled = true; } }; };

// ---------- Lese- und Hörtexte ----------
const textPage = i => {
  const t = TEXTS[i], list = t.s.map(x => x[0]), audio = list.every(canSay), hide = t.kind === 'listen' && audio; let playing = false;
  view.innerHTML = `<article class="story"><header class="cover"><button id="x" aria-label="Schließen" style="font-size:28px;width:44px">×</button>${band(i + 30)}<div class="year">${t.level}, ${t.kind === 'read' ? 'Lesen' : 'Hören'}</div><h1 lang="lt">${t.title}</h1></header><div class="pad">${(t.img || []).map(pic).join('')}
    ${audio ? `<div class="play"><button class="big" id="pl">Anhören</button>${slowBox()}</div>` : ''}
    <p class="mute">${hide ? 'Hör erst zu und beantworte die Fragen. Den Text kannst du danach mitlesen.' : 'Tippe auf einen Satz für die Übersetzung.'}</p>
    ${hide ? '<button class="big ghost" id="rv">Text zeigen</button>' : ''}<div id="tx" ${hide ? 'hidden' : ''}>${t.s.map((x, n) => `<div class="sent" data-n="${n}"><button lang="lt">${x[0]}</button>${sayBtn(x[0])}<small class="mute" hidden>${x[1]}</small></div>`).join('')}</div>
    <section><h2 style="margin-bottom:14px">Hast du es verstanden?</h2><div id="qa"></div><button class="big" id="go" hidden>Fertig</button></section></div></article>`;
  scrollTo(0, 0); $('#x').onclick = leave; $('#go').onclick = leave;
  const mark = n => { playing = n >= 0; if ($('#pl')) $('#pl').textContent = playing ? 'Stopp' : 'Anhören'; view.querySelectorAll('.sent').forEach(e => e.classList.toggle('on', +e.dataset.n === n)); };
  $('#pl')?.addEventListener('click', () => { if (playing) { hush(); mark(-1); } else speakAll(list, mark); });
  $('#rv')?.addEventListener('click', e => { $('#tx').hidden = false; e.target.remove(); });
  $('#tx').onclick = e => { const d = e.target.closest('.sent'); if (!d) return; if (e.target.closest('.say')) return mark(-1); const m = d.querySelector('small'); m.hidden = !m.hidden; };
  ask(t.quiz, () => { const first = !S.texts[t.id]; if (first) { S.texts[t.id] = day(); addXp(15); } if (gain('t-' + t.id, TOK[t.kind][LVN[t.level]], first) && t.kind === 'listen') { count('h'); save(); } $('#rv')?.click(); }, t.kind === 'listen' ? 'h' : 'v');
};

// ---------- Wortpakete und Gespräche ----------
const listen = (list, rows) => { const b = $('#pl'); const mark = n => { b.textContent = n >= 0 ? 'Stopp' : 'Alle nacheinander anhören'; rows().forEach((e, k) => e.classList.toggle('on', k === n)); if (n >= 0) rows()[n].scrollIntoView({ block: 'center' }); }; b.onclick = () => { if (b.textContent === 'Stopp') { hush(); mark(-1); } else speakAll(list, mark); }; };
const learn = c => [...warm(3), { t: 'new', words: c.slice(0, 5) }, ...shuffle(c.slice(0, 5)).map(w => ({ t: 'pick', w, dir: 'lt' })), ...(c.length > 5 ? [{ t: 'new', words: c.slice(5) }, ...shuffle(c.slice(5)).map(w => ({ t: 'pick', w, dir: 'lt' }))] : []), ...hear(c).slice(0, 4), ...shuffle(c).map((w, n) => ({ t: n % 2 ? 'type' : 'pick', w, dir: 'de' }))];
const packPage = i => { const p = PACKS[i], fresh_ = p.words.filter(w => !S.cards[w.id]), old = p.words.filter(w => S.cards[w.id]);
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span class="mute">${p.level}, ${p.words.length} Wörter</span></div><h1>${p.title}</h1><p class="mute" lang="lt" style="margin:6px 0 18px">${p.lt}</p>${fresh_.length ? `<button class="big" id="new">${Math.min(10, fresh_.length)} neue Wörter lernen</button>` : ''}${old.length ? '<button class="big ghost" id="old">Dieses Paket üben</button>' : ''}<button class="big ghost" id="pl" ${p.words.every(w => canSay(w.lt)) ? '' : 'hidden'}>Alle nacheinander anhören</button>
    <div style="margin-top:22px">${p.words.map(w => `<div class="row wl"><span><b lang="lt">${esc(w.lt)}</b><small class="mute">${esc(w.de)}${w.f ? ` · <i lang="lt">${esc(w.f)}</i>` : ''}</small></span><span class="mute">${S.cards[w.id] ? '✓' : ''}</span>${sayBtn(w.lt)}</div>`).join('')}</div></div>`;
  scrollTo(0, 0); $('#x').onclick = leave; listen(p.words.map(w => w.lt), () => [...view.querySelectorAll('.wl')]);
  $('#new')?.addEventListener('click', () => run(learn(fresh_.slice(0, 10)), ses => finish(ses, 'Zehn Schritte weiter', true), { a: 'Wortpaket', n: p.title }));
  $('#old')?.addEventListener('click', () => startReview(shuffle(old).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b).slice(0, 15))); };
const phrasePage = i => { const p = PHRASES[i];
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span></span></div><h1 style="margin-bottom:18px">${p.title}</h1><button class="big" id="go">Sätze üben</button><button class="big ghost" id="pl" ${p.s.every(x => canSay(x[0])) ? '' : 'hidden'}>Alle nacheinander anhören</button><div style="margin-top:22px">${p.s.map(([l, d]) => `<div class="new"><span><b lang="lt">${l}</b>${d}</span>${sayBtn(l)}</div>`).join('')}</div></div>`;
  scrollTo(0, 0); $('#x').onclick = leave; listen(p.s.map(x => x[0]), () => [...view.querySelectorAll('.new')]);
  $('#go').onclick = () => run(shuffle(p.s).map((s, n) => ({ t: 'build', s, hear: n % 3 === 2 && S.sound && canSay(s[0]) })), ses => { const first = !S.phr[p.id]; if (first) { S.phr[p.id] = day(); addXp(10); } gain('p-' + p.id, TOK.phr, first); finish(ses, `„${p.title}“ geschafft`, true); }, { a: 'Gespräch', n: p.title }); };

// Rollenspiel: Gegenüber spricht, man antwortet laut und vergleicht dann mit zwei möglichen Antworten
const talkPage = i => { const p = TALKS[i]; let n = 0;
  const line = ([l, d], me) => `<div class="new ${me ? 'me' : ''}"><span><b lang="lt">${l}</b><small class="mute" hidden>${d}</small></span>${sayBtn(l)}</div>`;
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span class="mute" id="cnt"></span></div><h1>${p.title}</h1><p class="mute" lang="lt" style="margin:6px 0 12px">${p.lt}</p><p>${p.intro}</p>${slowBox()}<p class="mute" style="margin-top:10px">Tippe auf einen Satz für die Übersetzung.</p><div id="chat"></div><div id="act" style="margin-top:18px"></div></div>`;
  scrollTo(0, 0); $('#x').onclick = leave;
  $('#chat').onclick = e => { if (e.target.closest('.say')) return; const m = e.target.closest('.new')?.querySelector('small'); if (m) m.hidden = !m.hidden; };
  const add = h => { $('#chat').insertAdjacentHTML('beforeend', h); };
  const show = () => { const end = () => $('#act').scrollIntoView({ block: 'end' });
    if (n === p.turns.length) { hush(); const first = !S.phr[p.id]; if (first) { S.phr[p.id] = day(); addXp(15); } gain('p-' + p.id, TOK.talk, first); $('#cnt').textContent = 'Geschafft'; $('#act').innerHTML = '<p><b>Gut geführt!</b> Spiel es noch einmal, bis die Antworten von selbst kommen.</p><button class="big" id="ag">Noch einmal</button><button class="big ghost" id="ok">Fertig</button>'; $('#ag').onclick = () => talkPage(i); $('#ok').onclick = leave; return end(); }
    const t = p.turns[n]; $('#cnt').textContent = `${n + 1} von ${p.turns.length}`; add(line(t.a)); if (S.sound) speak(t.a[0]);
    $('#act').innerHTML = `<p><b>Deine Antwort:</b> ${t.hint}</p><button class="big" id="sv">Antworten vergleichen</button>`; end();
    $('#sv').onclick = () => { hush(); add(t.b.map(b => line(b, true)).join('')); $('#act').innerHTML = '<button class="big" id="nx">Weiter</button>'; $('#nx').onclick = () => { n++; show(); }; end(); }; };
  show(); };

// ---------- Grammatik ----------
const grammarPage = i => {
  const g = GRAMMAR[i], table = t => `<div class="scroll"><table><thead><tr>${t[0].map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${t.slice(1).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  view.innerHTML = `<div class="ses gram"><div class="top"><button id="x" aria-label="Schließen">×</button><span class="mute">${g.level}, Kapitel ${i + 1} von ${GRAMMAR.length}</span></div><h1 style="margin-bottom:18px">${g.title}</h1>
    ${g.body.map(b => typeof b === 'string' ? `<p>${b}</p>` : table(b.t)).join('')}<h2 style="margin:22px 0 12px">Beispiele</h2>${g.ex.map(([lt, de]) => `<div class="new"><span><b lang="lt">${lt}</b>${de}</span>${sayBtn(lt)}</div>`).join('')}
    <div class="foot"><button class="big" id="qz">Regel prüfen</button>${g.drill ? '<button class="big ghost" id="dr">Im Trainer üben</button>' : ''}${GRAMMAR[i + 1] ? `<button class="big ghost" id="nx">Weiter: ${GRAMMAR[i + 1].title}</button>` : ''}</div></div>`;
  scrollTo(0, 0); $('#x').onclick = leave;
  $('#qz').onclick = () => run([...shuffle(g.quiz).map(q => ({ t: 'quiz', q })), ...g.ex.filter(e => e[0].split(' ').length > 2).map(s => ({ t: 'build', s }))], ses => { const first = !S.gram[g.id]; if (first) { S.gram[g.id] = day(); addXp(10); } gain('g-' + g.id, TOK.gram[LVN[g.level]], first); finish(ses, `„${g.title}“ geschafft`); }, { a: 'Grammatik', n: g.title });
  $('#dr')?.addEventListener('click', () => startDrill(g.drill.m, g.drill.c ? [...g.drill.c] : [g.drill.tense]));
  $('#nx')?.addEventListener('click', () => grammarPage(i + 1));
};

// ---------- Formentrainer ----------
const one = a => a[Math.random() * a.length | 0];
const MODES = [['nomen', 'Fälle', 'draugas, draugo, draugui …'], ['verb', 'Verben', 'dirbu, dirbau, dirbsiu …'], ['adj', 'Adjektiv und Nomen', 'geram draugui, gražioje mokykloje …'], ['satz', 'Lücken im Satz', 'Aš matau … (draugas)'], ['frei', 'Ganze Sätze übersetzen', 'Deutsch zu Litauisch, am schwersten']];
const ASKS = { G: 'ko?', D: 'kam?', A: 'ką?', I: 'kuo?', L: 'kur?', N: 'kas?' };
const makeTask = (m, pick) => {
  if (m === 'verb') { const t = one(pick), v = one(VERBS.filter(v => t !== 'imp' || !['norėti','galėti','žinoti','matyti','mylėti','turėti','suprasti'].includes(v.inf))), p = one(t === 'imp' ? [1, 3, 4] : [0, 1, 2, 3, 4]); return { t: 'form', key: TENSES[t], label: `${TENSES[t]}, ${PERS[p]}`, big: v.inf, sub: v.de, ans: v[t][p] }; }
  if (m === 'nomen' || m === 'adj') { const pool = pick.filter(c => m === 'nomen' ? c !== 'N' : true), c = one(pool.length ? pool : ['N']), n = one(NOUNS), pl = c === 'N' && m === 'nomen' ? 1 : Math.random() < .4 ? 1 : 0, form = nounForm(n, c, pl), label = `${CASES[c]} (${ASKS[c]}), ${pl ? 'Mehrzahl' : 'Einzahl'}`;
    if (m === 'nomen') return { t: 'form', key: CASES[c], label, big: n.lt, sub: n.de, ans: form };
    const a = one(ADJS); return { t: 'form', key: 'Adjektive', label, big: `${a[n.fem ? 'w' : 'm'][0]} ${n.lt}`, sub: `${a.de}, ${n.de}`, ans: `${a[n.fem ? 'w' : 'm']['NGDAIL'.indexOf(c) + (pl ? 6 : 0)]} ${form}` }; }
  const s = one(patternSentences(pick.join(''))), f = nounForm(s.n, s.c);
  if (m === 'satz') return { t: 'form', key: CASES[s.c], label: `Ergänze: ${s.n.lt}`, big: s.lt.replace(f, '____'), sub: s.de, ans: f, full: s.lt };
  return { t: 'form', key: 'Ganze Sätze', label: 'Übersetze ins Litauische', big: s.de, sub: `${s.n.lt} im ${CASES[s.c]}`, ans: s.lt, alt: s.lt.replace(/^(Aš|Mes) /, ''), full: s.lt };
};
const startDrill = (m, pick) => { const q = [], seen = new Set(); for (let k = 0; q.length < 12 && k < 300; k++) { const t = makeTask(m, pick), id = t.label + t.big; if (!seen.has(id)) { seen.add(id); q.push(t); } } run(q, ses => finish(ses, 'Training geschafft', true), { a: 'Formentrainer', n: 'Formentrainer' }); };
const drillSetup = m => {
  const verb = m === 'verb', opts = Object.entries(verb ? TENSES : CASES).filter(([k]) => k !== 'N'), mode = MODES.find(x => x[0] === m);
  view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Schließen">×</button><span></span></div><div class="body"><h1>${mode[1]}</h1><p class="mute" style="margin:8px 0 20px">Was willst du üben? Hier zählen auch die Sonderzeichen, denn sie ändern die Bedeutung.</p>${opts.map(([k, n], i) => `<label class="check"><input type="checkbox" name="o" value="${k}" ${i < 3 ? 'checked' : ''}> ${n}${verb ? '' : ` (${ASKS[k]})`}</label>`).join('')}<p id="msg" class="mute" role="status"></p></div><div class="foot"><button class="big" id="go">12 Aufgaben starten</button></div></div>`;
  scrollTo(0, 0); $('#x').onclick = leave;
  $('#go').onclick = () => { const p = [...view.querySelectorAll('[name=o]:checked')].map(o => o.value); p.length ? startDrill(m, p) : $('#msg').textContent = 'Wähle mindestens eine Form aus.'; };
};

// ---------- Übungen ----------
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.,!?„“"'’]/g, '').replace(/\s+/g, ' ').trim();
const strict = s => s.normalize('NFC').toLowerCase().replace(/[.,!?„“"'’]/g, '').replace(/\s+/g, ' ').trim();
const others = (w, key) => { const l = LESSONS.find(l => l.words.some(x => x[0] === w.id)), near = l ? lessonWords(l) : PACKS.find(p => p.words.some(x => x.id === w.id))?.words || [], out = [];
  for (const x of [...shuffle(near), ...shuffle(base)]) { if (out.length === 3) break; if (x.id !== w.id && x[key] !== w[key] && x.de !== w.de && !out.includes(x[key])) out.push(x[key]); } return out; };

const hear = w => S.sound ? shuffle(w).filter(x => canSay(x.lt)).map(w => ({ t: 'pick', w, dir: 'lt', hear: true })) : [];
const startLesson = i => {
  const l = LESSONS[i], w = lessonWords(l), q = warm(3);
  for (let k = 0; k < w.length; k += 5) { const c = w.slice(k, k + 5); q.push({ t: 'new', words: c }, ...shuffle(c).map(x => ({ t: 'pick', w: x, dir: 'lt' }))); }
  q.push({ t: 'tip', tip: l.tip }, ...shuffle(w).slice(0, 6).map((x, n) => ({ t: n % 2 ? 'type' : 'pick', w: x, dir: 'de' })), ...hear(w).slice(0, 3), ...l.sentences.map((s, n) => ({ t: 'build', s, hear: n % 2 === 1 && S.sound && canSay(s[0]) })), ...saetze(2, 1).filter(x => !l.sentences.some(e => e[0] === x.s[0])));
  run(q, ses => { const first = !S.done[l.id]; S.done[l.id] ||= day(); addXp(20); gain('l-' + l.id, TOK.lesson[LVN[l.level]], first); story(i, () => finish(ses, `„${l.title}“ geschafft`)); }, { a: 'Lektion', n: l.title });
};
const startReview = words => run(shuffle(words).map(w => { const b = S.cards[w.id].b; const ear = S.sound && canSay(w.lt) && Math.random() < .35; return b < 1 || ear ? { t: 'pick', w, dir: 'lt', hear: ear } : b < 2 ? { t: 'pick', w, dir: 'de' } : { t: 'type', w }; }), ses => finish(ses, 'Wiederholung geschafft', true), { a: 'Wiederholung', n: 'Wiederholung' });

const finish = (ses, title, fact) => {
  const f = FACTS[S.fact % FACTS.length]; if (fact) { S.fact++; save(); }
  view.innerHTML = `<div class="ses"><div class="body"><h1 style="margin-top:24px">${title}</h1><div class="nums"><div><b>${ses.ok}</b><span class="mute">auf Anhieb richtig</span></div><div><b>${(S.xp[day()] || 0) - ses.xp0}</b><span class="mute">Punkte gesammelt</span></div><div><b>${days(streak())}</b><span class="mute">${GS}</span></div><div><b>${S.xp[day()] || 0} / ${S.goal}</b><span class="mute">Tagesziel</span></div><div><b>${num(S.tok - ses.tok0)}</b><span class="mute">Tokens gesammelt</span></div><div><b>${mal(bonus())}</b><span class="mute">Serienbonus</span></div>${ses.p ? `<div><b>${pct(rate(ses.p))}</b><span class="mute">Fehlerquote</span></div><div><b>${dur(ses.sec)}</b><span class="mute">Dauer</span></div>` : ''}</div>
    ${ses.miss.length ? `<h3 style="margin:18px 0 6px">Das hat noch gehakt</h3>${[...new Map(ses.miss.map(m => [m[0], m])).values()].slice(0, 6).map(([l, d]) => `<div class="new"><span><b lang="lt">${esc(l)}</b>${esc(d)}</span>${sayBtn(l)}</div>`).join('')}<p class="mute" style="margin:8px 0 18px">Das kommt in den nächsten Tagen wieder.</p>` : ''}
    ${fact ? `<h3 style="margin-bottom:10px">Schon gewusst?</h3><p class="tip">${f}</p>` : ''}</div><div class="foot"><button class="big" id="go">Fertig</button></div></div>`;
  scrollTo(0, 0); $('#go').onclick = leave;
};

const bigSay = t => `<button class="ear" data-say="${esc(t)}" aria-label="Noch einmal anhören">${ICON}</button>`;
const run = (q, end, opt = { a: 'Übung', n: 'Übung' }) => {
  if (!q.length) return;
  enter();
  const ses = { failed: new Set(), graded: new Set(), ok: 0, xp0: S.xp[day()] || 0, tok0: S.tok, sec: 0, at: Date.now(), sk: {}, alt: {}, miss: [] }; let i = 0;
  const frame = (body, foot) => { view.innerHTML = `<div class="ses"><div class="top"><button id="x" aria-label="Übung beenden">×</button><div class="bar" role="progressbar" aria-valuenow="${i}" aria-valuemax="${q.length}" aria-label="Fortschritt der Übung"><i style="width:${i / q.length * 100}%"></i></div></div><div class="body">${body}</div><div class="foot">${foot}</div></div>`; $('#x').onclick = leave; scrollTo(0, 0); };
  const next = () => { hush(); i++; ses.sec += Math.min((Date.now() - ses.at) / 1000, 90); ses.at = Date.now(); if (i < q.length) return step(); logSes(ses, opt); if (opt.k) S.kurse.at(-1).k = 1; end(ses); };
  const result = (ok, answer, note = '', heard = '') => { const it = q[i]; merke(it, ok && !it.hint, ses);
    if (it.key) { const d = S.drill[it.key] ||= { ok: 0, no: 0 }; ok ? d.ok++ : d.no++; }
    if (it.w) grade(it.w.id, ok, ses); else { ok ? S.right++ : S.wrong++; save(); }
    if (ok) { addXp(2); if (!it.again && !it.hint) { ses.ok++; give((it.hear ? 3 : it.t === 'pick' || it.t === 'quiz' ? 1 : 2) * bonus()); } } else if (!opt.test) q.push({ ...it, again: true, hint: false });
    $('.foot').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}" role="status"><b>${ok ? 'Teisingai! Richtig.' : 'Noch nicht. Richtig ist:'}</b>${ok ? '' : `<span>${esc(answer)}</span>`}${note}</div><div class="again"><button class="big" id="go">Weiter</button>${heard && canSay(heard) ? `<button class="big ghost" data-say="${esc(heard)}" aria-label="Noch einmal anhören">${ICON}</button>` : ''}</div>`;
    $('#go').onclick = next; $('#go').focus({ preventScroll: true }); $('.foot').scrollIntoView({ block: 'end' }); };
  const step = () => { const it = q[i], w = it.w;
    if (it.t === 'new') { frame(`<h2 style="margin-bottom:16px">Neue Wörter</h2>${it.words.map(x => `<div class="new"><span><b lang="lt">${esc(x.lt)}</b>${esc(x.de)}${x.f ? `<small class="mute" lang="lt" style="display:block">${esc(x.f)}</small>` : ''}</span>${sayBtn(x.lt)}</div>`).join('')}`, '<button class="big" id="go">Weiter</button>'); $('#go').onclick = next; }
    if (it.t === 'tip') { frame(`<h2 style="margin-bottom:16px">${it.tip.title}</h2><ul class="tip">${it.tip.text.map(t => `<li>${t}</li>`).join('')}</ul>`, '<button class="big" id="go">Verstanden</button>'); $('#go').onclick = next; }
    if (it.t === 'quiz') { frame(`<h2 style="margin-bottom:18px">${it.q[0]}</h2><div id="o">${shuffle(it.q.slice(1)).map(o => `<button class="opt">${o}</button>`).join('')}</div>`, '');
      $('#o').onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const ok = b.textContent === it.q[1]; view.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.textContent === it.q[1]) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); result(ok, it.q[1]); }; }
    if (it.t === 'pick') { const from = it.dir, to = from === 'lt' ? 'de' : 'lt';
      frame(`<div class="mute">${it.hear ? 'Was hörst du?' : from === 'lt' ? 'Was bedeutet das?' : 'Wie heißt das auf Litauisch?'}</div>${it.hear ? bigSay(w.lt) : `<div class="word">${esc(w[from])} ${from === 'lt' ? sayBtn(w.lt) : ''}</div>`}<div id="o">${shuffle([w[to], ...others(w, to)]).map(o => `<button class="opt" lang="${to}">${esc(o)}</button>`).join('')}</div>`, '');
      $('#o').onclick = e => { const b = e.target.closest('.opt'); if (!b || b.disabled) return; const ok = b.textContent === w[to]; view.querySelectorAll('.opt').forEach(x => { x.disabled = true; if (x.textContent === w[to]) x.classList.add('ok'); }); if (!ok) b.classList.add('no'); if (to === 'lt') speak(w.lt); result(ok, w[to], it.hear ? `<span lang="lt">${esc(w.lt)}</span>` : '', w.lt); }; if (it.hear) speak(w.lt); }
    if (it.t === 'type' || it.t === 'form') { const form = it.t === 'form', want = form ? it.ans : w.lt;
      frame(`<div class="mute">${form ? esc(it.label) : 'Schreib es auf Litauisch'}</div><div class="word" ${form ? 'style="font-size:27px;margin-bottom:6px"' : ''}>${esc(form ? it.big : w.de)}</div>${form ? `<p class="mute">${esc(it.sub)}</p>` : ''}<form id="f"><input id="a" lang="lt" aria-label="Deine Antwort" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" enterkeyhint="done"><div class="keys">${[...'ąčęėįšųūž'].map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div><button class="big" style="margin-top:14px">Prüfen</button></form>`, '');
      const a = $('#a'); a.focus({ preventScroll: true });
      $('.keys').onpointerdown = e => e.preventDefault();
      $('.keys').onclick = e => { const c = e.target.dataset.c; if (c) { a.setRangeText(c, a.selectionStart, a.selectionEnd, 'end'); a.focus(); } };
      $('#f').onsubmit = e => { e.preventDefault(); if (!a.value.trim()) return; const same = form ? [] : allWords().filter(x => x.de === w.de).map(x => x.lt), near = [want, ...same].some(x => plain(a.value) === plain(x)), exact = [want, it.alt || want, ...same].some(x => strict(a.value) === strict(x)), ok = form ? exact : near; a.blur(); a.disabled = true; $('.keys').remove(); $('#f .big').remove(); speak(form ? it.full || want : want); result(ok, want, exact ? '' : form ? (near ? '<span>Fast: Nur die Sonderzeichen stimmen nicht.</span>' : it.key === 'Ganze Sätze' ? '<span>Eine andere Wortstellung kann auch richtig sein.</span>' : '') : near ? `<span>Achte auf die Sonderzeichen: <strong>${esc(want)}</strong></span>` : '', form ? it.full || want : want); }; }
    if (it.t === 'build') { const [lt, de] = it.s, W0 = lt.split(' '), teil = W0.length > 7 && !S.sst[lt]?.n[0] && !opt.test, words = teil ? W0.reduce((a, x, n) => { n % 2 ? a[a.length - 1] += ' ' + x : a.push(x); return a; }, []) : W0, pool = shuffle(words.map((x, n) => ({ x, n }))); let put = [];
      frame(`<div class="mute">${it.hear ? 'Hör zu und bilde den Satz' : 'Bilde den Satz auf Litauisch'}</div>${it.hear ? bigSay(lt) : `<div class="word" style="font-size:26px">${de}</div>`}${teil ? '<p class="mute">Ein langer Satz, deshalb beim ersten Mal in Stücken.</p>' : ''}<div class="tiles line" id="p"></div><div class="tiles" id="r"></div>`, `<button class="big" id="ck" disabled>Prüfen</button>${opt.test ? '' : '<button class="big ghost" id="hi">Tipp: nächstes Stück</button>'}`);
      const draw = () => { const b = o => `<button data-n="${o.n}" lang="lt">${o.x}</button>`; $('#p').innerHTML = put.map(b).join(''); $('#r').innerHTML = pool.filter(o => !put.includes(o)).map(b).join(''); $('#ck').disabled = put.length < words.length; };
      $('#r').onclick = e => { const n = e.target.dataset.n; if (n) { put.push(pool.find(o => o.n === +n)); draw(); } };
      $('#p').onclick = e => { const n = e.target.dataset.n; if (n) { put = put.filter(o => o.n !== +n); draw(); } };
      if ($('#hi')) $('#hi').onclick = () => { it.hint = true; let k = 0; while (k < put.length && put[k].x === words[k]) k++; put = put.slice(0, k); const o = pool.find(o => o.x === words[k] && !put.includes(o)); if (o) put.push(o); draw(); };
      $('#ck').onclick = () => { const ok = put.map(o => o.x).join(' ') === lt; $('#p').onclick = null; $('#r').onclick = null; speak(lt); result(ok, lt, `${it.hear ? `<span>${de}</span>` : ''}${ok && it.hint ? '<span>Mit Tipp geschafft. Der Satz kommt bald wieder.</span>' : !ok && W0.length > 5 ? '<span>Eine andere Wortstellung kann auch richtig sein.</span>' : ''}`, lt); }; draw(); if (it.hear) speak(lt); }
  };
  step();
};

// ---------- Offline ----------
if ('serviceWorker' in navigator) {
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => { update = true; if (tab === 'home' && !tabs.hidden) show(tab, true); });
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.ready.then(() => { offline = true; if (tab === 'progress' && !tabs.hidden) show(tab, true); });
}
navigator.storage?.persist?.().catch(() => {});
if (history.state?.in) history.replaceState(null, '');
dress(); umzug();
show('home');
loadAudio(); loadPics();
}
