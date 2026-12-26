// Reine Rechenlogik, alle Beträge in Cent.
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// Teilt einen Betrag nach Gewichten. Übrige Cent gehen an die größten Reste,
// bei Gleichstand wechselt die Reihenfolge je Ausgabe (seed), damit es nicht immer dieselbe Person trifft.
export function teile(total, gewichte, seed = '') {
  const ids = Object.keys(gewichte).filter(p => gewichte[p] > 0).sort();
  const summe = ids.reduce((a, p) => a + gewichte[p], 0);
  if (!ids.length || !summe) return {};
  const start = hash(seed) % ids.length;
  const teile = ids.map((p, i) => {
    const roh = total * gewichte[p] / summe, c = Math.floor(roh + 1e-9);
    return { p, c, rest: Math.round((roh - c) * 1e6), rang: (i - start + ids.length) % ids.length };
  });
  let offen = total - teile.reduce((a, t) => a + t.c, 0);
  for (const t of [...teile].sort((a, b) => b.rest - a.rest || a.rang - b.rang)) {
    if (offen <= 0) break;
    t.c++; offen--;
  }
  return Object.fromEntries(teile.map(t => [t.p, t.c]));
}

export const istGueltig = e => Number.isSafeInteger(e?.amount) && e.amount > 0 && !!e.payer && !!e.split &&
  Object.values(e.split).some(w => w > 0) &&
  Object.values(e.split).every(w => Number.isFinite(w) && w >= 0) &&
  (e.mode !== 'exact' || Object.values(e.split).reduce((a, b) => a + b, 0) === e.amount);

export const anteile = (e, id) => e.mode === 'exact' ? { ...e.split } : teile(e.amount, e.split, id);

export function salden(personen, ausgaben, zahlungen) {
  const s = {};
  const von = p => (s[p] ??= { bezahlt: 0, anteil: 0, gezahlt: 0, erhalten: 0, saldo: 0 });
  personen.forEach(von);
  for (const { id, data: e } of ausgaben) {
    if (!istGueltig(e)) continue;
    von(e.payer).bezahlt += e.amount;
    for (const [p, c] of Object.entries(anteile(e, id))) von(p).anteil += c;
  }
  for (const { data: z } of zahlungen) {
    if (!Number.isSafeInteger(z.amount) || z.amount <= 0 || !z.from || !z.to || z.from === z.to) continue;
    von(z.from).gezahlt += z.amount;
    von(z.to).erhalten += z.amount;
  }
  for (const x of Object.values(s)) x.saldo = x.bezahlt - x.anteil + x.gezahlt - x.erhalten;
  return s;
}

// Wenige Überweisungen: erst passende Paare, dann jeweils größte Schuld an größtes Guthaben.
export function ausgleich(s) {
  const b = Object.entries(s).map(([p, x]) => ({ p, c: x.saldo })).filter(x => x.c);
  const out = [];
  const zahle = (v, a, c) => { out.push({ from: v.p, to: a.p, amount: c }); v.c += c; a.c -= c; };
  for (const v of b) if (v.c < 0) { const a = b.find(x => x.c === -v.c); if (a) zahle(v, a, a.c); }
  for (;;) {
    const v = b.reduce((m, x) => x.c < (m?.c ?? 0) ? x : m, null);
    const a = b.reduce((m, x) => x.c > (m?.c ?? 0) ? x : m, null);
    if (!v || !a) return out;
    zahle(v, a, Math.min(-v.c, a.c));
  }
}

export function cent(text) {
  let t = String(text).replace(/[\s€]/g, '');
  if (t.includes(',')) t = t.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return /^\d{1,7}(\.\d{1,2})?$/.test(t) ? Math.round(parseFloat(t) * 100) : null;
}
export const euro = c => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
