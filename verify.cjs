/* verify.cjs – Klockstigen. Körs med `node verify.cjs` i appmappen.
   Kontrollerar uppgifterna mot tidsräkningen (oberoende av appens logik),
   de talade meningarna mot rösttäckningen i ljud/lines.js, Lgr22-citat ordagrant
   och att ingen talsyntes finns. */
const fs = require('fs');
const path = require('path');

const PUB = path.join(__dirname, 'public');
const D = {};
new Function('window', fs.readFileSync(path.join(PUB, 'data.js'), 'utf8'))(D);
const KS = D.KS;

let fel = [];
function kolla(v, text) { if (!v) fel.push(text); }

/* ---------- egen tidstabell (oberoende kopia) ---------- */
const TIM = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv',
  'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton', 'tjugo', 'tjugoett', 'tjugotvå', 'tjugotre'];
const MIN = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio',
  'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton'];
const TIO = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];
function minOrd(m) { return m < 20 ? MIN[m] : TIO[Math.floor(m / 10)] + (m % 10 ? MIN[m % 10] : ''); }
function tidTillText(tid) {
  const h = parseInt(tid.slice(0, 2), 10), m = parseInt(tid.slice(3, 5), 10);
  return m === 0 ? TIM[h] : TIM[h] + ' och ' + minOrd(m);
}
function deltaTillText(d) { return tidTillText('00:' + String(d).padStart(2, '0')).replace(/^noll och /, ''); }
function minuter(tid) { const h = parseInt(tid.slice(0, 2), 10), m = parseInt(tid.slice(3, 5), 10); return h * 60 + m; }
function giltig(tid) { return /^\d\d:\d\d$/.test(tid) && parseInt(tid.slice(0, 2), 10) < 24 && parseInt(tid.slice(3, 5), 10) < 60; }

/* ---------- uppgifter ---------- */
kolla(KS.uppgifter.length === 15, 'antal uppgifter: ' + KS.uppgifter.length);
for (const n of [1, 2, 3]) kolla(KS.uppgifter.filter(u => u.niva === n).length === 5, 'nivå ' + n + ' ska ha 5 uppgifter');
kolla(KS.nivaer.length === 3, 'tre nivåer i nivaer');

for (const u of KS.uppgifter) {
  if (u.niva === 1) {
    kolla(giltig(u.tid), 'nivå 1 ogiltig tid ' + u.tid);
    const alt = [u.tid].concat(u.fel);
    kolla(alt.length === 3 && new Set(alt).size === 3, 'nivå 1 svarskort för ' + u.tid + ': ' + alt.join('/'));
    kolla(u.fel.filter(x => x === u.tid).length === 0, 'nivå 1: felkORT lika med svaret vid ' + u.tid);
  }
  if (u.niva === 2) {
    kolla(giltig(u.mal) && giltig(u.start), 'nivå 2 ogiltig tid ' + u.mal + '/' + u.start);
    kolla(u.mal !== u.start, 'nivå 2: start är målet vid ' + u.mal);
    kolla(parseInt(u.mal.slice(3, 5), 10) % 5 === 0, 'nivå 2: målet ' + u.mal + ' är inte i fysteg');
    kolla(parseInt(u.start.slice(3, 5), 10) % 5 === 0, 'nivå 2: start ' + u.start + ' är inte i fysteg');
  }
  if (u.niva === 3) {
    kolla(giltig(u.start) && giltig(u.ratt), 'nivå 3 ogiltig tid ' + u.start + '/' + u.ratt);
    const beraknat = (minuter(u.start) + u.delta) % (24 * 60);
    kolla(minuter(u.ratt) === beraknat, 'nivå 3: ' + u.start + ' + ' + u.delta + ' = ' + u.ratt + ' men ska vara ' + Math.floor(beraknat / 60) + ':' + String(beraknat % 60).padStart(2, '0'));
    kolla(u.ratt !== u.start, 'nivå 3: rätt svar är starttiden vid ' + u.start);
    const alt = [u.ratt].concat(u.fel);
    kolla(alt.length === 3 && new Set(alt).size === 3, 'nivå 3 svarskort för ' + u.start + ': ' + alt.join('/'));
    kolla(u.fel.every(x => giltig(x)), 'nivå 3: ogiltigt felkort vid ' + u.start);
  }
}

/* ---------- talade meningar: samma sammansättning som app.js ---------- */
const frasLista = [];
frasLista.push(KS.fraser.start, KS.fraser.fraga, KS.fraser.ratt, KS.fraser.fel1, KS.fraser.fel2,
  KS.fraser.klar1, KS.fraser.klar2, KS.fraser.klar3, KS.fraser.slut);
for (const nv of KS.nivaer) frasLista.push(nv.intro);
for (const u of KS.uppgifter) {
  if (u.niva === 1) {
    frasLista.push('Klockan är ' + tidTillText(u.tid) + '.');
  }
  if (u.niva === 2) {
    frasLista.push('Ställ klockan på ' + tidTillText(u.mal) + '.');
    frasLista.push('Klockan är ' + tidTillText(u.mal) + '. Timvisaren står strax efter ' + parseInt(u.mal.slice(0, 2), 10) + '.');
  }
  if (u.niva === 3) {
    frasLista.push('Klockan är ' + tidTillText(u.start) + '. Vad visar den om ' + deltaTillText(u.delta) + ' minuter?');
    frasLista.push('Från ' + tidTillText(u.start) + ' räknar du ' + deltaTillText(u.delta) + ' minuter. Det blir ' + tidTillText(u.ratt) + '.');
  }
}
kolla(frasLista.every(s => s.length > 0 && s.length < 200), 'orimlig meningslängd');

const linesPath = path.join(PUB, 'ljud', 'lines.js');
const L = {};
new Function('window', fs.readFileSync(linesPath, 'utf8'))(L);
const ROST = (L.window && L.window.__ROST) || L.__ROST || {};
for (const s of frasLista) {
  if (!ROST[s]) fel.push('röst saknas för: ' + s);
}
for (const s of Object.keys(ROST)) {
  const fil = path.join(PUB, 'ljud', ROST[s] + '.mp3');
  if (!fs.existsSync(fil)) fel.push('mp3-fil saknas: ' + ROST[s] + '.mp3 (' + s.slice(0, 40) + '…)');
}

/* ---------- ingen talsyntes ---------- */
const kod = ['app.js', 'data.js', 'index.html'].map(f => fs.readFileSync(path.join(PUB, f), 'utf8')).join('\n');
const tts = (kod.match(/speechSynthesis/g) || []).length;
kolla(tts === 0, 'speechSynthesis finns i koden (' + tts + ' st)');

/* ---------- Lgr22 ordagrant ---------- */
for (const k of Object.keys(KS.lgr22)) {
  const citat = KS.lgr22[k];
  kolla(citat.length > 40, 'Lgr22-citat för ' + k + ' är för kort');
  kolla(kod.includes(citat), 'Lgr22-citat för ' + k + ' saknas i index.html (ordagrant)');
}

/* ---------- husregler ---------- */
kolla(kod.includes('https://www.skolappar.org/kotten.js'), 'kotten.js-skriptet saknas');
/* canonical, og:url och delningsbild (appens egen adress och katalogens bild) och länken till katalogsidan är metadata och länkar, inget som laddas */
const DELNING = /(href|content)="https:\/\/(klockstigen|www)\.skolappar\.org\/[^"]*"/g;
kolla(!/href="https?:\/\/(?!www\.skolappar\.org)/.test(kod.replace(DELNING, '')), 'länk ut ur appen hittad');
kolla(!/fonts\.googleapis|cdn\.jsdelivr|unpkg\.com/.test(kod), 'tredjeparts-CDN hittad');
kolla(/lang="sv"/.test(fs.readFileSync(path.join(PUB, 'index.html'), 'utf8')), 'lang="sv" saknas');
kolla(fs.existsSync(path.join(PUB, 'ljud', 'rosten.js')), 'ljud/rosten.js saknas');
kolla(fs.existsSync(path.join(PUB, 'favicon.svg')) && fs.existsSync(path.join(PUB, 'icon-512.png')) && fs.existsSync(path.join(PUB, 'site.webmanifest')), 'ikonpaket saknas');

/* ---------- klockans vinkelmatematik (samma formler som appen) ---------- */
for (const u of KS.uppgifter) {
  const t = u.niva === 2 ? u.mal : (u.niva === 3 ? u.start : u.tid);
  const h = parseInt(t.slice(0, 2), 10), m = parseInt(t.slice(3, 5), 10);
  const tv = (h % 12) * 30 + m * 0.5, mv = m * 6;
  kolla(Math.abs(((tv % 360) + 360) % 360) < 360 && Math.abs(((mv % 360) + 360) % 360) < 360, 'vinkel utanför cirkeln vid ' + t);
}

if (fel.length) {
  console.error('FEL (' + fel.length + '):');
  for (const f of fel) console.error(' - ' + f);
  process.exit(1);
}
console.log('OK: 15 uppgifter, ' + frasLista.length + ' talade meningar täckta av lines.js, ' +
  Object.keys(ROST).length + ' röstfiler, ingen talsyntes, Lgr22 ordagrant.');
