import { API, KEY } from './config.js';
import { cent, euro, anteile, salden, ausgleich, istGueltig } from './abrechnung.js';

const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${{
  start: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6', listen: 'M9 6h12M9 12h12M9 18h12M3 6l1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2',
  plan: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', geld: 'M3 7h18v12H3zM3 7l12-4v4M16 13h2', infos: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 11v6M12 7.5v.1',
  hak: 'M5 12l5 5 9-10' }[n]}"/></svg>`;

/* ---------- Speicher und Abgleich ---------- */
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privater Modus */ } }, del: k => { try { localStorage.removeItem(k); } catch { /* */ } } };
// Linkaufbau: #gruppencode öffnet die Gruppe, #gruppencode~person meldet zusätzlich direkt als diese Person an.
const ausLink = t => { let h = ''; try { h = decodeURIComponent(t.split('#').pop().trim()); } catch { /* kaputter Link */ } const [c, p] = h.split('~'); return { c, p }; };
let { c: code, p: linkPerson } = ausLink(location.hash);
code ||= ls.get('silvester-code') || '';
let sk = '', srv = new Map(), seq = 0, box = [], ich = null, offline = false, laeuft = false, geladen = false;
let tab = 'start', liste = 'shop', nurIch = false;

async function rpc(fn, args) {
  const ab = new AbortController(), t = setTimeout(() => ab.abort(), 15000);
  try {
    const r = await fetch(`${API}/rest/v1/rpc/${fn}`, { method: 'POST', signal: ab.signal,
      headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      throw Object.assign(new Error(e.message || r.status), { fest: r.status >= 400 && r.status < 500 && ![401, 403, 404, 408, 429].includes(r.status) });
    }
    return await r.json();
  } finally { clearTimeout(t); }
}
const merke = () => { ls.set(sk + 'box', box); ls.set(sk + 'srv', { seq, items: [...srv.values()] }); };

function oeffne(c) {
  code = c; sk = 'silvester-' + c.slice(0, 8) + '-';
  const alt = ls.get(sk + 'srv');
  srv = new Map((alt?.items || []).map(i => [i.id, i])); seq = alt?.seq || 0; geladen = !!alt;
  box = ls.get(sk + 'box') || []; ich = ls.get(sk + 'ich');
  if (linkPerson) { ich = linkPerson; ls.set(sk + 'ich', ich); linkPerson = null; }
}
// Ansicht = Serverstand plus eigene, noch nicht übertragene Änderungen
function stand() {
  const m = new Map(srv);
  for (const o of box) {
    const i = m.get(o.id), d = { ...i?.data, ...o.patch };
    for (const k in d) if (d[k] === null) delete d[k];
    m.set(o.id, { id: o.id, kind: o.kind, data: d, version: i?.version || 0, deleted: o.deleted ?? i?.deleted ?? false });
  }
  return m;
}
let S = new Map();
const alle = k => [...S.values()].filter(i => i.kind === k && !i.deleted);
const hol = id => S.get(id);

function speichere(kind, id, patch, { base = null, deleted = null } = {}) {
  box.push({ op: uid(), id: id || uid(), kind, patch, base, deleted });
  merke(); zeichne(); abgleich();
}
async function abgleich() {
  if (laeuft || !code) return;
  laeuft = true;
  let neu = false;
  try {
    while (box.length) {
      const o = box[0];
      let r;
      try {
        r = await rpc('trip_save', { p_code: code, p_op: o.op, p_id: o.id, p_kind: o.kind, p_patch: o.patch, p_base: o.base, p_deleted: o.deleted });
      } catch (e) {
        if (!e.fest || e.message === 'unknown_code') throw e;
        box.shift(); neu = true; merke();
        toast('Eine Änderung wurde vom Server abgelehnt und nicht gespeichert.');
        continue;
      }
      box.shift(); srv.set(o.id, r.item); neu = true;
      if (r.status === 'conflict') {
        box = box.filter(x => x.id !== o.id || x.base === null);
        toast('Jemand anderes hat diesen Eintrag gerade geändert. Du siehst jetzt den neuen Stand, bitte trage deine Änderung noch einmal ein.', null, 9000);
      } else for (const x of box) if (x.id === o.id && x.base !== null) x.base = r.item.version;
      merke();
    }
    const r = await rpc('trip_sync', { p_code: code, p_since: seq });
    for (const i of r.items) { const a = srv.get(i.id); if (!a || a.version < i.version) { srv.set(i.id, i); neu = true; } }
    if (r.seq !== seq) { seq = r.seq; merke(); }
    if (!geladen) { geladen = neu = true; ls.set('silvester-code', code); setzeLink(); }
    if (offline) { offline = false; neu = true; }
  } catch (e) {
    if (e.message === 'unknown_code') { laeuft = false; if (box.length) toast('Der Gruppencode gilt nicht mehr.'); ls.del('silvester-code'); return codeFrage(true); }
    if (!offline) { offline = true; neu = true; }
  }
  laeuft = false;
  if (neu) zeichne();
}
// Die Adresse trägt immer Gruppe und Person, damit auch „Zum Startbildschirm“ angemeldet bleibt.
const setzeLink = () => history.replaceState(null, '', '#' + encodeURIComponent(code) + (ich ? '~' + ich : ''));
setInterval(() => { if (!document.hidden) abgleich(); }, 7000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) abgleich(); });
addEventListener('online', abgleich);
addEventListener('hashchange', () => { const { c, p } = ausLink(location.hash); if (c && (c !== code || (p && p !== ich))) { linkPerson = p; oeffne(c); zeichne(); abgleich(); } });

/* ---------- Hilfen ---------- */
const leute = () => alle('person').sort((a, b) => (a.data.pos || 0) - (b.data.pos || 0));
const name = id => { const p = hol(id); return p ? p.data.name || 'Person ' + p.data.pos : 'Entfernte Person'; };
const wer = id => id === ich ? 'du' : name(id);
const conf = () => hol('settings')?.data || {};
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dat = s => new Date(s + 'T12:00');
const okDat = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && !isNaN(dat(s));
const tag = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => okDat(s) ? dat(s).toLocaleDateString('de-DE', o) : 'Ohne Datum';
const kurz = s => tag(s, { weekday: 'short', day: 'numeric', month: 'numeric' });
const rechne = () => salden(leute().map(p => p.id), alle('expense'), alle('payment'));
const nachTitel = (a, b) => (a.data.title || '').localeCompare(b.data.title || '', 'de');
function tage() {
  const c = conf(), out = [];
  if (!okDat(c.from)) return out;
  const ende = okDat(c.to) && c.to >= c.from ? c.to : iso(new Date(dat(c.from).getTime() + 2 * 864e5));
  for (let d = dat(c.from); iso(d) <= ende && out.length < 21; d.setDate(d.getDate() + 1)) out.push(iso(d));
  return out;
}
let tt;
function toast(text, undo, ms = 6000) {
  clearTimeout(tt);
  const t = $('#toast'); t.textContent = text; t.hidden = false;
  if (undo) { const b = document.createElement('button'); b.textContent = 'Rückgängig'; b.onclick = () => { t.hidden = true; undo(); }; t.append(b); }
  tt = setTimeout(() => t.hidden = true, ms);
}
function loesche(id) {
  const i = hol(id); if (!i) return;
  speichere(i.kind, id, {}, { deleted: true });
  toast(`„${i.data.title || i.data.name || 'Eintrag'}“ gelöscht.`, () => speichere(i.kind, id, {}, { deleted: false }));
}

/* ---------- Vorschläge zum Antippen ---------- */
const KAT = ['Obst & Gemüse', 'Kühlregal', 'Vorrat', 'Brot', 'Getränke', 'Snacks', 'Haushalt', 'Sonstiges'];
const VOR = {
  shop: [['Raclettekäse', '1,2 kg', 1], ['Kartoffeln', '2 kg', 0], ['Gemüse fürs Raclette', '', 0], ['Baguette', '3', 3], ['Eier', '12', 1], ['Aufschnitt und Käse', '', 1], ['Butter', '1', 1], ['Milch', '2 l', 1], ['Kaffee', '', 2], ['Nudeln', '1 kg', 2], ['Sekt', '3 Flaschen', 4], ['Alkoholfreier Sekt', '1 Flasche', 4], ['Wasser', '', 4], ['Saft', '', 4], ['Chips und Nüsse', '', 5], ['Spülmaschinentabs', '', 6], ['Müllbeutel', '', 6], ['Toilettenpapier', '', 6]],
  bring: [['Handtücher', 'each'], ['Badesachen', 'each'], ['Hausschuhe', 'each'], ['Regenjacke und feste Schuhe', 'each'], ['Personalausweis und Krankenkassenkarte', 'each'], ['Geschirrtücher', 'one'], ['Raclettegerät', 'one'], ['Bluetooth-Box', 'one'], ['Mehrfachsteckdose', 'one'], ['Gewürze und Öl', 'one'], ['Reiseapotheke', 'one'], ['Ladekabel fürs E-Auto', 'one'], ['Lichterkette', 'one']],
  game: [['6 nimmt!', '2 bis 10 Personen, ca. 45 Min.'], ['Codenames', 'Zwei Teams, ca. 20 Min.'], ['Just One', '3 bis 7 Personen, ca. 20 Min.'], ['Skyjo', '2 bis 8 Personen, ca. 30 Min.'], ['Wizard', '3 bis 6 Personen, ca. 45 Min.'], ['Activity', 'Teams, ca. 60 Min.'], ['Tabu', 'Zwei Teams, ca. 45 Min.'], ['Stadt, Land, Fluss', 'Nur Zettel und Stifte']],
  task: [['Frühstückstisch decken'], ['Spülmaschine ein- und ausräumen'], ['Müll wegbringen'], ['Brötchen holen']]
};
const NAMEN = { shop: 'Einkauf', bring: 'Mitbringen', game: 'Spiele' };

/* ---------- Ansichten ---------- */
const leer = t => `<p class="leer0">${t}</p>`;
const hak = (id, an, text, feld = 'done') => `<button class="hak" data-a="hak" data-id="${esc(id)}" data-f="${esc(feld)}" aria-pressed="${!!an}" aria-label="${esc(text)}"><i>${ic('hak')}</i></button>`;
const werBtn = i => `<button class="wer${i.data.who ? '' : ' leer'}" data-a="nimm" data-id="${esc(i.id)}">${i.data.who ? esc(i.data.who === ich ? 'Du' : name(i.data.who)) : 'Wer?'}</button>`;
const mitte = (i, sub) => `<button class="m" data-a="edit" data-id="${esc(i.id)}"><b>${esc(i.data.title)}${i.data.qty ? ', ' + esc(i.data.qty) : ''}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
const vorschlag = k => {
  const da = new Set(alle(k).map(i => (i.data.title || '').toLowerCase()));
  const v = VOR[k].map((x, n) => [x, n]).filter(([x]) => !da.has(x[0].toLowerCase()));
  return v.length ? `<div class="grp"><h3>Vorschläge, antippen zum Übernehmen</h3><div class="chips">${v.map(([x, n]) => `<button data-a="vor" data-k="${k}" data-n="${n}">${esc(x[0])}</button>`).join('')}</div></div>` : '';
};
const neuZeile = (k, ph) => `<form class="neu" data-neu="${k}"><input id="neu-${k}" maxlength="120" autocomplete="off" placeholder="${ph}" aria-label="${ph}"><button class="btn">Hinzufügen</button></form>`;

const BILD = `<svg class="bild" viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="h" x2="0" y2="1"><stop stop-color="#ee7f79"/><stop offset="1" stop-color="#ffd0ab"/></linearGradient><path id="f" d="M0-92C5-74 13-64 20-57L11-58C16-42 26-32 34-26L20-28C26-14 36-5 44 0H-44C-36-5-26-14-20-28L-34-26C-26-32-16-42-11-58L-20-57C-13-64-5-74 0-92Z"/></defs>
<path fill="url(#h)" d="M0 0h800v400H0z"/><circle cx="560" cy="196" r="34" fill="#fff0dc"/>
<path fill="#e58f8b" d="M0 268q120-60 260-24t250-14 290 18v152H0z"/><path fill="#a85a68" d="M0 300q170-46 380-14t420-16v130H0z"/>
<g fill="#5b3b4d"><use href="#f" x="240" y="306"/><use href="#f" x="290" y="300"/><use href="#f" x="335" y="308"/><use href="#f" x="590" y="298"/><use href="#f" x="640" y="304"/></g>
<path fill="#fff4ec" d="M0 326q200-44 430-18t370-14v106H0z"/>
<g fill="#173b36"><use href="#f" transform="translate(255 352) scale(1.25)"/><use href="#f" transform="translate(620 336) scale(1.35)"/><use href="#f" transform="translate(690 356) scale(1.7)"/></g>
<path class="rauch" d="M486 218c-9-13 9-20 0-33s8-18 2-29" fill="none" stroke="#fff4ec" stroke-width="7" stroke-linecap="round" opacity=".8"/>
<path fill="#5a1a30" d="M478 222h17v34h-17z"/><path fill="#8c2a49" d="M352 288h176v66H352z"/><path fill="#701f39" d="M470 288h58v66h-58z"/>
<path fill="#fff" d="M334 292l56-60h112l44 60z"/><path fill="#f3d3cb" d="M470 292l32-60 44 60z"/>
<path fill="#ffd98a" d="M368 304h28v24h-28zM408 304h28v24h-28zM486 304h26v50h-26z"/><path stroke="#8c2a49" stroke-width="3" d="M382 304v24M422 304v24M368 316h28M408 316h28"/>
<path fill="#ffe3b8" d="M484 354h30l26 24h-70z"/><path fill="#ffffff" d="M0 366q220-30 420-10t380-8v52H0z"/></svg>`;

const V = {
  start() {
    const c = conf(), s = rechne()[ich]?.saldo || 0, heute = iso(new Date());
    const n = okDat(c.from) ? Math.round((dat(c.from) - dat(heute)) / 864e5) : null;
    const satz = n === null ? 'Tragt die Reisedaten ein.' : n > 1 ? `Noch ${n} Tage bis zur Anreise` : n === 1 ? 'Morgen geht es los' : n === 0 ? 'Heute ist Anreise' : okDat(c.to) && heute > c.to ? 'Schön war’s. Jetzt nur noch abrechnen.' : `Tag ${1 - n} in der Hütte`;
    const offen = ['shop', 'bring', 'task'].flatMap(alle).filter(i => i.data.mode !== 'each' && !i.data.done);
    const pack = alle('bring').filter(i => i.data.mode === 'each' && !i.data['p:' + ich]);
    const mein = offen.filter(i => i.data.who === ich), frei = offen.filter(i => !i.data.who);
    const naechst = alle('plan').filter(i => (i.data.day || '') >= heute).sort(planSort).slice(0, 4);
    return `<header class="hero">${BILD}<div class="t"><h1>${esc(c.title || 'Silvester')}</h1><p>${esc(satz)}</p></div></header><div class="wrap cols z">
<div class="cols"><div class="saldo"><div><p>${s > 0 ? 'Du bekommst' : s < 0 ? 'Du schuldest' : 'Dein Stand'}</p><b>${euro(Math.abs(s))}</b></div><button class="btn" data-a="ausgabe">Ausgabe eintragen</button></div>
<section><h2>Deine offenen Punkte</h2>${mein.length || pack.length ? `<ul>${mein.map(i => `<li class="li">${hak(i.id, 0, i.data.title + ' erledigt')}${mitte(i, { shop: 'Einkaufen', bring: 'Mitbringen', task: 'Aufgabe' }[i.kind])}</li>`).join('')}${pack.map(i => `<li class="li">${hak(i.id, 0, i.data.title + ' eingepackt', 'p:' + ich)}${mitte(i, 'Einpacken')}</li>`).join('')}</ul>` : leer('Gerade nichts offen. Übernimm etwas aus den Listen.')}</section>
${frei.length ? `<section><h2>Noch ohne Zuständige</h2><ul>${frei.slice(0, 8).map(i => `<li class="li">${mitte(i, { shop: 'Einkaufen', bring: 'Mitbringen', task: 'Aufgabe' }[i.kind])}<button class="btn2" data-a="nehmich" data-id="${esc(i.id)}">Mach ich</button></li>`).join('')}</ul>${frei.length > 8 ? `<p class="mut klein">und ${frei.length - 8} weitere in den Listen</p>` : ''}</section>` : ''}</div>
<div class="cols"><section><h2>Kurz und wichtig</h2><div class="fakten" style="grid-template-columns:1fr 1fr"><div>Anreise<b>${esc(okDat(c.from) ? kurz(c.from) : 'offen')}</b><small class="mut">${esc(c.checkin)}</small></div><div>Abreise<b>${esc(okDat(c.to) ? kurz(c.to) : 'offen')}</b><small class="mut">${esc(c.checkout)}</small></div></div><p style="margin-top:12px"><button class="btn2" data-a="settings">Reisedaten bearbeiten</button></p></section>
<section><h2>Als Nächstes</h2>${naechst.length ? `<ul>${naechst.map(planZeile).join('')}</ul>` : leer('Noch nichts geplant.')}</section>
<section><h2>Wer ist dabei</h2><ul>${leute().map(p => `<li class="li"><button class="m" data-a="person" data-id="${esc(p.id)}"><b>${esc(name(p.id))}${p.id === ich ? ' (du)' : ''}</b>${p.data.name ? '' : '<span>Name fehlt noch</span>'}</button></li>`).join('')}</ul><div class="ak"><button class="btn2" data-a="teilen">Links verschicken</button><button class="btn2" data-a="person">Person hinzufügen</button><button class="btn2" data-a="wechsel">Ich bin jemand anderes</button></div></section></div></div>`;
  },
  listen() {
    const L = { shop: einkauf, bring: mitbringen, game: spiele }[liste];
    return `<div class="wrap"><div class="kopf"><h1>Listen</h1></div><div class="seg">${Object.entries(NAMEN).map(([k, n]) => `<button data-a="liste" data-k="${k}" aria-pressed="${k === liste}">${n}</button>`).join('')}</div>${L()}</div>`;
  },
  plan() {
    const p = alle('plan'), T = tage(), rest = p.filter(i => !T.includes(i.data.day)), tasks = alle('task').sort((a, b) => !!a.data.done - !!b.data.done || nachTitel(a, b));
    return `<div class="wrap"><div class="kopf"><h1>Plan</h1><button class="btn" data-a="plan">Eintragen</button></div>
${okDat(conf().to) ? '' : `<p class="leer0" style="margin-bottom:16px">Der Abreisetag fehlt noch. <button class="btn2" data-a="settings">Eintragen</button></p>`}<div class="cols z"><div>${T.map(d => `<div class="grp"><div class="kopf" style="margin:0"><h2>${esc(tag(d))}</h2><button class="rot" data-a="plan" data-d="${d}">Dazu</button></div>${p.some(i => i.data.day === d) ? `<ul>${p.filter(i => i.data.day === d).sort(planSort).map(planZeile).join('')}</ul>` : '<p class="mut">Noch frei</p>'}</div>`).join('')}${rest.length ? `<div class="grp"><h2>Andere Tage</h2><ul>${rest.sort(planSort).map(planZeile).join('')}</ul></div>` : ''}</div>
<section><h2>Aufgaben im Haus</h2>${neuZeile('task', 'Neue Aufgabe')}<ul>${tasks.map(i => `<li class="li${i.data.done ? ' fertig' : ''}">${hak(i.id, i.data.done, i.data.title + ' erledigt')}${mitte(i, esc(i.data.note))}${werBtn(i)}</li>`).join('')}</ul>${vorschlag('task')}</section></div></div>`;
  },
  geld() {
    const s = rechne(), z = ausgleich(s), e = alle('expense'), ges = e.filter(i => istGueltig(i.data)).reduce((a, i) => a + i.data.amount, 0);
    const buch = [...e, ...alle('payment')].sort((a, b) => (b.data.date || '').localeCompare(a.data.date || '') || (b.data.at || 0) - (a.data.at || 0));
    const m = s[ich]?.saldo || 0;
    return `<div class="wrap"><div class="kopf"><h1>Geld</h1><button class="btn2" data-a="zahlung">Rückzahlung eintragen</button></div>
<div class="cols z"><div class="cols"><div class="saldo"><div><p>${m > 0 ? 'Du bekommst' : m < 0 ? 'Du schuldest' : 'Dein Stand'}</p><b>${euro(Math.abs(m))}</b></div><button class="btn" data-a="ausgabe">Ausgabe eintragen</button></div>
<section><h2>Ausgaben und Zahlungen</h2>${buch.length ? `<ul>${buch.map(buchZeile).join('')}</ul>` : leer('Noch keine Ausgaben. Trage zum Beispiel die Miete oder den ersten Einkauf ein.')}</section></div>
<div class="cols"><section><h2>So wird ausgeglichen</h2>${z.length ? `<ul>${z.map((x, n) => `<li class="li"><div class="m"><b>${esc(name(x.from))} an ${esc(name(x.to))}</b><span>${euro(x.amount)}</span></div><button class="btn2" data-a="bezahlt" data-from="${esc(x.from)}" data-to="${esc(x.to)}" data-c="${x.amount}">Ist bezahlt</button></li>`).join('')}</ul><p class="ak"><button class="btn2" data-a="text">Abrechnung als Text kopieren</button></p>` : leer(e.length ? 'Alles ausgeglichen.' : 'Hier steht später, wer wem wie viel überweist.')}</section>
<section><h2>Übersicht</h2><p class="mut">Gesamtausgaben ${euro(ges)}</p><ul>${Object.entries(s).map(([p, x]) => `<li class="li"><div class="m"><b>${esc(name(p))}</b><span>bezahlt ${euro(x.bezahlt)}, Anteil ${euro(x.anteil)}</span></div><div class="bet ${x.saldo > 0 ? 'plus' : x.saldo < 0 ? 'minus' : ''}">${x.saldo > 0 ? '+' : ''}${euro(x.saldo)}</div></li>`).join('')}</ul>${kategorien(e, ges)}<p class="ak"><button class="btn2" data-a="csv">Als Tabelle (CSV) speichern</button></p></section></div></div></div>`;
  },
  infos() {
    const I = alle('info').sort((a, b) => (a.data.pos || 99) - (b.data.pos || 99));
    return `<div class="wrap"><div class="kopf"><h1>Infos zum Haus</h1><button class="btn" data-a="info">Info hinzufügen</button></div><div class="infos">${I.map(i => `<article class="info"><div class="k"><h2>${esc(i.data.title)}</h2><button class="rot" data-a="edit" data-id="${esc(i.id)}">Bearbeiten</button></div>${i.data.check ? '<span class="tag">Bitte noch prüfen</span>' : ''}${absatz(i.data.text)}${links(i.data)}</article>`).join('') || leer('Noch keine Infos.')}</div></div>`;
  }
};
const absatz = t => { let out = '', ul = false; for (const z of String(t || '').split('\n')) { const l = z.startsWith('- '); if (l !== ul) { out += l ? '<ul>' : '</ul>'; ul = l; } out += l ? `<li>${esc(z.slice(2))}</li>` : z.trim() ? `<p>${esc(z)}</p>` : ''; } return out + (ul ? '</ul>' : ''); };
const links = d => { const l = []; if (/^https:\/\//.test(d.url || '')) l.push(`<a href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">${esc(d.urlText || 'Zur Quelle')}</a>`); if (/^https:\/\//.test(d.map || '')) l.push(`<a href="${esc(d.map)}" target="_blank" rel="noopener noreferrer">Route öffnen</a>`); if (/^\+?[\d ]{3,20}$/.test(d.tel || '')) l.push(`<a href="tel:${esc(d.tel.replace(/ /g, ''))}">${esc(d.tel)} anrufen</a>`); return l.length ? `<div class="links">${l.join('')}</div>` : ''; };
const planSort = (a, b) => (a.data.day || '').localeCompare(b.data.day || '') || (a.data.time || '99').localeCompare(b.data.time || '99') || nachTitel(a, b);
const planZeile = i => `<li class="li">${mitte(i, esc([tab === 'start' || !tage().includes(i.data.day) ? kurz(i.data.day) : '', i.data.time ? i.data.time + ' Uhr' : '', i.data.type === 'essen' ? 'Essen' : '', (i.data.team || []).map(name).join(', '), i.data.note].filter(Boolean).join(' · ')))}</li>`;
function buchZeile(i) {
  const d = i.data;
  if (i.kind === 'payment') return `<li class="li"><button class="m" data-a="edit" data-id="${esc(i.id)}"><b>${esc(name(d.from))} an ${esc(name(d.to))}</b><span>${esc(kurz(d.date))} · Rückzahlung</span></button><div class="bet">${euro(d.amount || 0)}</div></li>`;
  const mein = istGueltig(d) ? anteile(d, i.id)[ich] || 0 : 0, net = (d.payer === ich ? d.amount : 0) - mein;
  return `<li class="li"><button class="m" data-a="edit" data-id="${esc(i.id)}"><b>${esc(d.title)}</b><span>${esc(kurz(d.date))} · ${esc(name(d.payer))} hat bezahlt</span></button><div class="bet">${euro(d.amount || 0)}<span class="${net > 0 ? 'plus' : net < 0 ? 'minus' : ''}">${net > 0 ? 'dir zu ' + euro(net) : net < 0 ? 'dein Anteil ' + euro(-net) : mein ? 'nur für dich' : 'ohne dich'}</span></div></li>`;
}
const GKAT = ['Unterkunft', 'Einkauf', 'Restaurant', 'Fahrt', 'Freizeit', 'Sonstiges'];
function kategorien(e, ges) {
  if (!ges) return '';
  const k = {}; for (const { data: d } of e) if (istGueltig(d)) k[d.cat || 'Sonstiges'] = (k[d.cat || 'Sonstiges'] || 0) + d.amount;
  return `<div class="grp"><h3>Wofür</h3>${Object.entries(k).sort((a, b) => b[1] - a[1]).map(([n, c]) => `<div style="margin:8px 0"><div class="kopf" style="margin:0"><span>${esc(n)}</span><b>${euro(c)}</b></div><div class="balken" style="width:${100 * c / ges}%"></div></div>`).join('')}</div>`;
}
function einkauf() {
  const a = alle('shop').filter(i => !nurIch || i.data.who === ich), o = a.filter(i => !i.data.done), f = a.filter(i => i.data.done && !i.data.exp);
  const z = i => `<li class="li${i.data.done ? ' fertig' : ''}">${hak(i.id, i.data.done, i.data.title + ' gekauft')}${mitte(i, esc(i.data.note))}${werBtn(i)}</li>`;
  return `${neuZeile('shop', 'Zum Beispiel: Kartoffeln, 2 kg')}<div class="chips"><button data-a="nurich" aria-pressed="${nurIch}">Nur meine</button></div>
${o.length ? KAT.map(k => { const x = o.filter(i => (KAT.includes(i.data.cat) ? i.data.cat : 'Sonstiges') === k).sort(nachTitel); return x.length ? `<div class="grp"><h3>${esc(k)}</h3><ul>${x.map(z).join('')}</ul></div>` : ''; }).join('') : leer('Auf der Einkaufsliste steht gerade nichts Offenes.')}
${f.length ? `<div class="grp"><div class="kopf" style="margin:0"><h3>Im Wagen (${f.length})</h3><button class="btn" data-a="kasse">Einkauf abrechnen</button></div><ul>${f.sort(nachTitel).map(z).join('')}</ul></div>` : ''}${vorschlag('shop')}`;
}
function mitbringen() {
  const a = alle('bring').sort(nachTitel), eins = a.filter(i => i.data.mode !== 'each'), jeder = a.filter(i => i.data.mode === 'each'), L = leute();
  return `${neuZeile('bring', 'Was soll mit?')}<div class="cols z"><section><h2>Einer für alle</h2>${eins.length ? `<ul>${eins.map(i => `<li class="li${i.data.done ? ' fertig' : ''}">${hak(i.id, i.data.done, i.data.title + ' eingepackt')}${mitte(i, esc(i.data.note))}${werBtn(i)}</li>`).join('')}</ul>` : leer('Noch nichts eingetragen.')}</section>
<section><h2>Jeder für sich</h2>${jeder.length ? `<ul>${jeder.map(i => { const n = L.filter(p => i.data['p:' + p.id]).length; return `<li class="li${i.data['p:' + ich] ? ' fertig' : ''}">${hak(i.id, i.data['p:' + ich], i.data.title + ' eingepackt', 'p:' + ich)}${mitte(i, `${n} von ${L.length} haben es eingepackt${i.data.note ? ' · ' + esc(i.data.note) : ''}`)}</li>`; }).join('')}</ul>` : leer('Noch nichts eingetragen.')}</section></div>${vorschlag('bring')}`;
}
function spiele() {
  const st = i => leute().filter(p => i.data['v:' + p.id]);
  return `${neuZeile('game', 'Welches Spiel?')}${alle('game').length ? `<ul>${alle('game').sort((a, b) => st(b).length - st(a).length || nachTitel(a, b)).map(i => { const v = st(i), an = !!i.data['v:' + ich]; return `<li class="li">${mitte(i, esc([i.data.note, v.length ? 'Lust haben: ' + v.map(p => name(p.id)).join(', ') : ''].filter(Boolean).join(' · ')))}<button class="${an ? 'btn' : 'btn2'}" data-a="hak" data-id="${esc(i.id)}" data-f="v:${esc(ich)}" aria-pressed="${an}">${an ? 'Dabei' : 'Lust?'} ${v.length}</button>${werBtn(i)}</li>`; }).join('')}</ul><p class="mut klein" style="margin-top:8px">Das Feld „Wer?“ sagt, wer das Spiel mitbringt.</p>` : leer('Noch keine Spiele. Schlagt welche vor und stimmt ab.')}${vorschlag('game')}`;
}

function zeichne() {
  S = stand();
  if (!geladen) { if (offline) $('#view').innerHTML = '<p class="laden">Keine Verbindung. Sobald du wieder Netz hast, geht es automatisch weiter.</p>'; return; }
  const netz = $('#netz'); netz.hidden = !offline;
  netz.textContent = box.length ? `Offline. ${box.length} Änderung${box.length > 1 ? 'en werden' : ' wird'} übertragen, sobald du Netz hast.` : 'Offline. Du siehst den letzten Stand.';
  if (!ich || !hol(ich) || hol(ich).deleted) { $('#nav').hidden = true; return werBistDu(); }
  document.title = conf().title || 'Silvester';
  $('#nav').hidden = false;
  $('#nav').innerHTML = [['start', 'Start'], ['listen', 'Listen'], ['plan', 'Plan'], ['geld', 'Geld'], ['infos', 'Infos']].map(([k, n]) => `<button data-a="tab" data-k="${k}"${k === tab ? ' aria-current="page"' : ''}>${ic(k)}${n}</button>`).join('');
  male(V[tab]());
}
// Neuzeichnen, ohne halb getippte Eingaben oder den Fokus zu verlieren
function male(html) {
  const a = document.activeElement, werte = {};
  for (const f of $('#view').querySelectorAll('input[id]')) werte[f.id] = f.value;
  const merk = $('#view').contains(a) ? (a.id ? '#' + a.id : a.dataset.a ? `[data-a="${a.dataset.a}"]${a.dataset.id ? `[data-id="${CSS.escape(a.dataset.id)}"]` : ''}${a.dataset.k ? `[data-k="${a.dataset.k}"]` : ''}` : null) : null;
  const pos = a?.selectionStart;
  $('#view').innerHTML = html;
  for (const k in werte) { const f = document.getElementById(k); if (f) f.value = werte[k]; }
  const f = merk && $('#view ' + merk);
  if (f) { f.focus({ preventScroll: true }); if (pos != null && f.setSelectionRange) f.setSelectionRange(pos, pos); }
}
function werBistDu() {
  if ($('#view .start')) { if (document.activeElement?.closest?.('.start form')) return; }
  male(`<header class="hero">${BILD}<div class="t"><h1>${esc(conf().title || 'Silvester')}</h1><p>Wer bist du?</p></div></header><div class="start"><ul>${leute().filter(p => p.data.name).map(p => `<li class="li"><button class="btn2" data-a="ich" data-id="${esc(p.id)}">${esc(p.data.name)}</button></li>`).join('')}</ul>
<form data-ich class="cols" style="gap:10px;margin-top:20px"><label class="feld" for="ich-name">Dein Name steht nicht dabei?</label><div class="neu"><input id="ich-name" maxlength="40" autocomplete="given-name" placeholder="Vorname"><button class="btn">Los</button></div></form></div>`);
}
function codeFrage(falsch) {
  $('#nav').hidden = true;
  $('#view').innerHTML = `<header class="hero">${BILD}<div class="t"><h1>Silvester</h1><p>${falsch ? 'Dieser Link stimmt nicht.' : 'Diese Seite ist nur für die Gruppe.'}</p></div></header><div class="start"><form data-code class="cols" style="gap:10px"><label class="feld" for="code">Öffne den Link aus eurer Gruppe oder füge ihn hier ein</label><div class="neu"><input id="code" autocomplete="off"><button class="btn">Öffnen</button></div></form></div>`;
  code = '';
}

/* ---------- Formulare ---------- */
const f = (l, id, html) => `<label for="${id}">${l}${html}</label>`;
const inp = (l, id, v = '', x = '') => f(l, id, `<input id="${id}" value="${esc(v)}" ${x}>`);
const sel = (l, id, opts, v) => f(l, id, `<select id="${id}">${opts.map(([k, n]) => `<option value="${esc(k)}"${k === (v ?? '') ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>`);
const pOpt = (l = 'Noch offen') => [...(l ? [['', l]] : []), ...leute().map(p => [p.id, name(p.id) + (p.id === ich ? ' (du)' : '')])];
const pOptMit = (...ids) => [...pOpt(null), ...ids.filter(x => x && !leute().some(p => p.id === x)).map(x => [x, name(x)])];
const val = id => document.getElementById(id)?.value.trim() ?? '';
function dialog(titel, felder, save, id) {
  const d = $('#dlg');
  d.innerHTML = `<form novalidate><h2 id="dlg-t">${esc(titel)}</h2>${felder}<p class="err" role="alert"></p><div class="ak"><button class="btn" type="submit">Speichern</button><button class="btn2" type="button" data-zu>Abbrechen</button>${id ? '<button class="rot" type="button" data-weg>Löschen</button>' : ''}</div></form>`;
  d.querySelector('[data-zu]').onclick = () => d.close();
  if (id) d.querySelector('[data-weg]').onclick = () => { if (hol(id)?.kind === 'person' && !darfWeg(id)) { d.querySelector('.err').textContent = 'Diese Person steht in der Abrechnung und kann nicht entfernt werden.'; return; } d.close(); loesche(id); };
  d.querySelector('form').addEventListener('input', () => { d.querySelector('.err').textContent = ''; });
  d.querySelector('form').onsubmit = e => { e.preventDefault(); const m = save(); if (m) d.querySelector('.err').textContent = m; else d.close(); };
  d.showModal();
}
const darfWeg = id => ![...alle('expense'), ...alle('payment')].some(({ data: d }) => d.payer === id || d.from === id || d.to === id || d.split?.[id]);
const NEUTITEL = { shop: 'Einkauf', bring: 'Mitbringen', game: 'Spiel', task: 'Aufgabe' };
const E = {
  einfach(i) {
    const d = i.data, k = i.kind;
    dialog(NEUTITEL[k] + ' bearbeiten', inp('Was', 'e-title', d.title, 'maxlength="120"') + (k === 'shop' ? `<div class="zwei">${inp('Menge', 'e-qty', d.qty, 'maxlength="40"')}${sel('Abteilung', 'e-cat', KAT.map(x => [x, x]), d.cat || 'Sonstiges')}</div>` : '') +
      (k === 'bring' ? sel('Für wen', 'e-mode', [['one', 'Einer für alle'], ['each', 'Jeder für sich']], d.mode || 'one') : '') + sel(k === 'game' || k === 'bring' ? 'Wer bringt es mit' : 'Wer übernimmt das', 'e-who', pOpt(), d.who) + inp('Notiz', 'e-note', d.note, 'maxlength="300"'), () => {
      if (!val('e-title')) return 'Bitte einen Namen eintragen.';
      const p = { title: val('e-title'), who: val('e-who') || null, note: val('e-note') || null };
      if (k === 'shop') Object.assign(p, { qty: val('e-qty') || null, cat: val('e-cat') });
      if (k === 'bring') p.mode = val('e-mode');
      speichere(k, i.id, p);
    }, i.id);
  },
  plan(i, tagV) {
    const d = i?.data || { day: tagV || tage().find(t => t >= iso(new Date())) || conf().from, type: 'aktiv' };
    dialog(i ? 'Plan bearbeiten' : 'In den Plan', inp('Was', 'e-title', d.title, 'maxlength="120" placeholder="Zum Beispiel Raclette am Abend"') + `<div class="zwei">${inp('Tag', 'e-day', d.day, 'type="date"')}${inp('Uhrzeit', 'e-time', d.time, 'type="time"')}</div>` + sel('Art', 'e-type', [['aktiv', 'Unternehmung'], ['essen', 'Essen']], d.type) +
      `<fieldset class="feld" style="border:0;padding:0;margin:0"><legend>Wer kümmert sich</legend>${leute().map(p => `<div class="auf"><label><input type="checkbox" name="team" value="${esc(p.id)}"${(d.team || []).includes(p.id) ? ' checked' : ''}>${esc(name(p.id))}</label></div>`).join('')}</fieldset>` + inp('Notiz', 'e-note', d.note, 'maxlength="300"'), () => {
      if (!val('e-title')) return 'Bitte eintragen, was geplant ist.';
      if (!okDat(val('e-day'))) return 'Bitte einen Tag wählen.';
      speichere('plan', i?.id, { title: val('e-title'), day: val('e-day'), time: val('e-time') || null, type: val('e-type'), note: val('e-note') || null, team: [...document.querySelectorAll('#dlg [name=team]:checked')].map(x => x.value) });
    }, i?.id);
  },
  info(i) {
    const d = i?.data || {};
    dialog(i ? 'Info bearbeiten' : 'Neue Info', inp('Überschrift', 'e-title', d.title, 'maxlength="80"') + f('Text (Zeilen mit „- “ werden zur Liste)', 'e-text', `<textarea id="e-text" maxlength="3000">${esc(d.text)}</textarea>`) + inp('Link', 'e-url', d.url, 'type="url" placeholder="https://"') + inp('Telefon', 'e-tel', d.tel, 'type="tel"') +
      `<div class="auf"><label><input type="checkbox" id="e-check"${d.check ? ' checked' : ''}>Muss noch geprüft werden</label></div>`, () => {
      if (!val('e-title')) return 'Bitte eine Überschrift eintragen.';
      if (val('e-url') && !/^https:\/\//.test(val('e-url'))) return 'Der Link muss mit https:// beginnen.';
      speichere('info', i?.id, { title: val('e-title'), text: val('e-text'), url: val('e-url') || null, tel: val('e-tel') || null, check: $('#e-check').checked || null, ...(i ? {} : { pos: 50 }) }, { base: i ? i.version : null });
    }, i?.id);
  },
  settings() {
    const d = conf(), v = hol('settings');
    dialog('Reisedaten', inp('Titel', 'e-title', d.title, 'maxlength="60"') + `<div class="zwei">${inp('Anreise', 'e-from', d.from, 'type="date"')}${inp('Abreise', 'e-to', d.to, 'type="date"')}</div><div class="zwei">${inp('Check-in', 'e-in', d.checkin, 'maxlength="60"')}${inp('Check-out', 'e-out', d.checkout, 'maxlength="60"')}</div>`, () => {
      if (val('e-from') && val('e-to') && val('e-to') < val('e-from')) return 'Die Abreise liegt vor der Anreise.';
      speichere('settings', 'settings', { title: val('e-title') || null, from: val('e-from') || null, to: val('e-to') || null, checkin: val('e-in') || null, checkout: val('e-out') || null }, { base: v.version });
    });
  },
  person(i) {
    dialog(i ? 'Name ändern' : 'Person hinzufügen', inp('Name', 'e-title', i?.data.name, 'maxlength="40"'), () => {
      if (!val('e-title')) return 'Bitte einen Namen eintragen.';
      if (leute().some(p => p.id !== i?.id && (p.data.name || '').toLowerCase() === val('e-title').toLowerCase())) return 'Den Namen gibt es schon. Bitte unterscheidbar machen.';
      speichere('person', i?.id, { name: val('e-title'), ...(i ? {} : { pos: Math.max(0, ...[...S.values()].filter(x => x.kind === 'person').map(x => x.data.pos || 0)) + 1 }) });
    }, i && i.id !== ich ? i.id : null);
  },
  payment(i, v) {
    const d = i?.data || v || { from: ich, date: iso(new Date()) };
    dialog(i ? 'Rückzahlung bearbeiten' : 'Rückzahlung eintragen', sel('Von', 'e-from', pOptMit(d.from), d.from) + sel('An', 'e-to', pOptMit(d.to), d.to || leute().find(p => p.id !== d.from)?.id) + `<div class="zwei">${inp('Betrag in €', 'e-amt', d.amount ? (d.amount / 100).toFixed(2).replace('.', ',') : '', 'inputmode="decimal"')}${inp('Datum', 'e-date', d.date, 'type="date"')}</div>`, () => {
      const c = cent(val('e-amt'));
      if (!c) return 'Bitte einen gültigen Betrag eintragen, zum Beispiel 12,50.';
      if (val('e-from') === val('e-to')) return 'Bitte zwei verschiedene Personen wählen.';
      speichere('payment', i?.id, { from: val('e-from'), to: val('e-to'), amount: c, date: okDat(val('e-date')) ? val('e-date') : iso(new Date()), at: d.at || Date.now() }, { base: i ? i.version : null });
    }, i?.id);
  },
  expense(i, v = {}) {
    const d = i?.data || { payer: ich, date: iso(new Date()), cat: 'Einkauf', mode: 'equal', split: Object.fromEntries(leute().map(p => [p.id, 1])), ...v };
    const neuId = i?.id || uid();
    const P = [...leute().map(p => p.id), ...Object.keys(d.split || {}).filter(x => !leute().some(p => p.id === x))];
    let mode = d.mode;
    const w = {}; for (const p of P) w[p] = { an: (d.split?.[p] || 0) > 0, t: mode === 'exact' ? (d.split?.[p] ? (d.split[p] / 100).toFixed(2).replace('.', ',') : '') : mode === 'equal' ? '' : String(d.split?.[p] || '').replace('.', ',') };
    const M = [['equal', 'Gleich'], ['exact', 'Beträge'], ['shares', 'Anteile'], ['percent', 'Prozent']];
    dialog(i ? 'Ausgabe bearbeiten' : 'Neue Ausgabe', inp('Wofür', 'e-title', d.title, 'maxlength="120" placeholder="Zum Beispiel Einkauf Jumbo"') + `<div class="zwei">${inp('Betrag in €', 'e-amt', d.amount ? (d.amount / 100).toFixed(2).replace('.', ',') : '', 'inputmode="decimal" placeholder="0,00"')}${sel('Bezahlt von', 'e-payer', pOptMit(d.payer), d.payer)}</div><div class="zwei">${inp('Datum', 'e-date', d.date, 'type="date"')}${sel('Kategorie', 'e-cat', GKAT.map(x => [x, x]), d.cat)}</div>
<div class="feld"><span>Aufteilen</span><div class="seg" style="margin:0">${M.map(([k, n]) => `<button type="button" data-m="${k}">${n}</button>`).join('')}</div></div><div id="auf"></div><p id="rest" class="mut klein" role="status"></p>` + inp('Notiz', 'e-note', d.note, 'maxlength="300"'), () => {
      const c = cent(val('e-amt')), s = split();
      if (!val('e-title')) return 'Bitte eintragen, wofür das Geld war.';
      if (!c) return 'Bitte einen gültigen Betrag eintragen, zum Beispiel 12,50.';
      if (!s) return 'Bitte die Aufteilung prüfen, ein Wert ist keine gültige Zahl.';
      const sum = Object.values(s).reduce((a, b) => a + b, 0);
      if (!sum) return 'Bitte mindestens eine Person auswählen.';
      if (mode === 'exact' && sum !== c) return `Die Beträge ergeben ${euro(sum)}, die Ausgabe ist ${euro(c)}.`;
      if (mode === 'percent' && Math.abs(sum - 100) > .001) return `Die Prozente ergeben ${sum.toLocaleString('de-DE')} statt 100.`;
      speichere('expense', neuId, { title: val('e-title'), amount: c, payer: val('e-payer'), date: okDat(val('e-date')) ? val('e-date') : iso(new Date()), cat: val('e-cat'), note: val('e-note') || null, mode, split: s, at: d.at || Date.now() }, { base: i ? i.version : null });
      for (const x of v.kasse || []) speichere('shop', x, { exp: neuId });
      if (!i) toast(`${euro(c)} eingetragen.`);
    }, i?.id);
    const dlg = $('#dlg');
    function split() {
      const s = {};
      for (const p of P) {
        if (mode === 'equal') { if (w[p].an) s[p] = 1; continue; }
        if (!w[p].t.trim()) continue;
        const z = mode === 'exact' ? cent(w[p].t) : /^\d{1,4}([.,]\d{1,3})?$/.test(w[p].t.trim()) ? parseFloat(w[p].t.replace(',', '.')) : null;
        if (z === null) return null;
        if (z) s[p] = z;
      }
      return s;
    }
    function vorschau() {
      const c = cent(val('e-amt')) || 0, s = split(), sum = s ? Object.values(s).reduce((a, b) => a + b, 0) : 0, a = s && sum ? anteile({ amount: c, mode, split: s }, neuId) : {};
      for (const o of dlg.querySelectorAll('output')) o.textContent = a[o.dataset.p] ? euro(a[o.dataset.p]) : '–';
      $('#rest').textContent = !s ? 'Bitte nur Zahlen eintragen.' : mode === 'exact' ? (c === sum ? 'Passt genau.' : c > sum ? `Noch ${euro(c - sum)} zu verteilen.` : `${euro(sum - c)} zu viel verteilt.`) : mode === 'percent' ? `${sum.toLocaleString('de-DE')} von 100 Prozent verteilt.` : '';
    }
    function maleAuf() {
      for (const b of dlg.querySelectorAll('[data-m]')) b.setAttribute('aria-pressed', b.dataset.m === mode);
      $('#auf').innerHTML = P.map(p => mode === 'equal' ? `<div class="auf"><label><input type="checkbox" data-p="${esc(p)}"${w[p].an ? ' checked' : ''}>${esc(name(p))}</label><output data-p="${esc(p)}"></output></div>` : `<div class="auf"><label for="w-${esc(p)}">${esc(name(p))}</label><input class="w" id="w-${esc(p)}" data-p="${esc(p)}" inputmode="decimal" value="${esc(w[p].t)}" placeholder="0">${mode === 'exact' ? '' : `<output data-p="${esc(p)}"></output>`}</div>`).join('');
      vorschau();
    }
    dlg.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (b.dataset.m === mode) return; mode = b.dataset.m; for (const p of P) w[p].t = mode === 'shares' && w[p].an ? '1' : ''; maleAuf(); });
    $('#auf').oninput = e => { const p = e.target.dataset.p; if (e.target.type === 'checkbox') w[p].an = e.target.checked; else w[p].t = e.target.value; vorschau(); };
    $('#e-amt').oninput = vorschau;
    maleAuf();
  }
};

/* ---------- Aktionen ---------- */
async function kopiere(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch { dialog('Zum Kopieren', f('Text markieren und kopieren', 'e-text', `<textarea id="e-text" readonly style="min-height:220px">${esc(t)}</textarea>`), () => {}); $('#e-text').select(); } }
const linkUrl = p => location.origin + location.pathname + '#' + encodeURIComponent(code) + (p ? '~' + p : '');
async function teile(url, ok) {
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: conf().title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  kopiere(url, ok);
}
const A = {
  tab(b) { tab = b.dataset.k; zeichne(); scrollTo(0, 0); },
  liste(b) { liste = b.dataset.k; zeichne(); },
  nurich() { nurIch = !nurIch; zeichne(); },
  ich(b) { ich = b.dataset.id; ls.set(sk + 'ich', ich); setzeLink(); zeichne(); scrollTo(0, 0); },
  wechsel() { ich = null; ls.del(sk + 'ich'); setzeLink(); zeichne(); scrollTo(0, 0); },
  hak(b) { const i = hol(b.dataset.id), k = b.dataset.f; if (i) speichere(i.kind, i.id, { [k]: i.data[k] ? null : true, ...(k === 'done' && i.kind === 'shop' ? { exp: null } : {}) }); },
  nehmich(b) { const i = hol(b.dataset.id); if (i) speichere(i.kind, i.id, { who: ich }); },
  nimm(b) { const i = hol(b.dataset.id); if (!i) return; if (!i.data.who) A.nehmich(b); else dialog(i.data.title, sel('Wer übernimmt das', 'e-who', pOpt(), i.data.who), () => { speichere(i.kind, i.id, { who: val('e-who') || null }); }); },
  vor(b) { const k = b.dataset.k, x = VOR[k][b.dataset.n]; speichere(k, null, { title: x[0], ...(k === 'shop' ? { qty: x[1] || null, cat: KAT[x[2]] } : k === 'bring' ? { mode: x[1] } : k === 'game' ? { note: x[1] } : {}) }); },
  edit(b) { const i = hol(b.dataset.id); if (i) (E[i.kind] || E.einfach)(i); },
  ausgabe() { E.expense(); }, zahlung() { E.payment(); }, info() { E.info(); }, settings() { E.settings(); },
  plan(b) { E.plan(null, b.dataset.d); },
  person(b) { E.person(hol(b.dataset.id)); },
  kasse() { const x = alle('shop').filter(i => i.data.done && !i.data.exp && (!nurIch || i.data.who === ich)); E.expense(null, { title: 'Einkauf', note: x.map(i => i.data.title).join(', ').slice(0, 300), kasse: x.map(i => i.id) }); },
  bezahlt(b) { const id = uid(); speichere('payment', id, { from: b.dataset.from, to: b.dataset.to, amount: +b.dataset.c, date: iso(new Date()), at: Date.now() }); toast('Rückzahlung eingetragen.', () => speichere('payment', id, {}, { deleted: true })); },
  text() { const s = rechne(), z = ausgleich(s); kopiere(`Abrechnung ${conf().title || ''}\n\n` + z.map(x => `${name(x.from)} überweist ${euro(x.amount)} an ${name(x.to)}`).join('\n') + '\n\nSalden:\n' + Object.entries(s).map(([p, x]) => `${name(p)}: ${x.saldo > 0 ? '+' : ''}${euro(x.saldo)}`).join('\n'), 'Abrechnung kopiert.'); },
  teilen() {
    const d = $('#dlg');
    d.innerHTML = `<h2 id="dlg-t">Links verschicken</h2><p style="margin:8px 0">Jeder Link meldet die Person direkt an. Wer einen Link hat, kann alles sehen und ändern.</p><ul>${leute().map(p => `<li class="li"><div class="m"><b>${esc(name(p.id))}</b></div><button class="btn2" data-l="${esc(p.id)}">Link teilen</button></li>`).join('')}<li class="li"><div class="m"><b>Für alle</b><span>Fragt beim ersten Öffnen nach dem Namen</span></div><button class="btn2" data-l="">Link teilen</button></li></ul><div class="ak" style="margin-top:16px"><button class="btn" data-zu>Fertig</button></div>`;
    d.querySelector('[data-zu]').onclick = () => d.close();
    d.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { d.close(); teile(linkUrl(b.dataset.l), b.dataset.l ? `Link für ${name(b.dataset.l)} kopiert.` : 'Link für alle kopiert.'); });
    d.showModal();
  },
  csv() {
    const L = Object.keys(rechne()), q = v => { v = String(v ?? ''); if (/^[=+@\t-]/.test(v) && !/^-?[\d.,]+$/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }, g = c => (c / 100).toFixed(2).replace('.', ',');
    const r = [['Datum', 'Art', 'Was', 'Kategorie', 'Betrag', 'Bezahlt von', 'An', ...L.map(p => 'Anteil ' + name(p)), 'Notiz']];
    for (const { id, data: d } of alle('expense').filter(i => istGueltig(i.data))) { const a = anteile(d, id); r.push([d.date, 'Ausgabe', d.title, d.cat, g(d.amount), name(d.payer), '', ...L.map(p => g(a[p] || 0)), d.note]); }
    for (const { data: d } of alle('payment')) r.push([d.date, 'Rückzahlung', '', '', g(d.amount), name(d.from), name(d.to), ...L.map(() => ''), '']);
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + r.map(z => z.map(q).join(';')).join('\r\n')], { type: 'text/csv' })); a.download = 'silvester-abrechnung.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b); });
document.addEventListener('submit', e => {
  const n = e.target.dataset;
  if ('neu' in n) {
    e.preventDefault(); const F = e.target.querySelector('input'), t = F.value.trim(); if (!t) return;
    F.value = ''; const p = { title: t };
    if (n.neu === 'shop') { const m = t.match(/^(.+),\s*([^,]*\d[^,]*)$/); if (m) { p.title = m[1].trim(); p.qty = m[2].trim(); } p.cat = VOR.shop.filter(x => x[0].toLowerCase() === p.title.toLowerCase()).map(x => KAT[x[2]])[0] || 'Sonstiges'; }
    if (n.neu === 'bring') p.mode = 'one';
    speichere(n.neu, null, p);
  } else if ('ich' in n) {
    e.preventDefault(); const t = val('ich-name'); if (!t) return;
    const da = leute().find(p => (p.data.name || '').toLowerCase() === t.toLowerCase()), frei = leute().find(p => !p.data.name);
    const id = da?.id || frei?.id || uid(); ich = id; ls.set(sk + 'ich', id); setzeLink(); document.activeElement.blur();
    if (da) return zeichne();
    // Freier Platz: base sorgt dafür, dass zwei Personen nicht denselben Platz belegen
    speichere('person', id, { name: t, ...(frei ? {} : { pos: leute().length + 1 }) }, { base: frei ? frei.version : null });
  } else if ('code' in n) { e.preventDefault(); const { c, p } = ausLink(val('code')); if (c) { linkPerson = p; oeffne(c); setzeLink(); $('#view').innerHTML = '<p class="laden">Wird geladen …</p>'; abgleich(); } }
});
if (code) { oeffne(code); zeichne(); abgleich(); } else codeFrage(false);
