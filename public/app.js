/* app.js – Klockstigen. Läs klockan, ställ visaren, räkna tiden.
   Allt ritas i koden (SVG + DOM). Ingen talsyntes: window.__rost spelar mp3 från ljud/. */
(function () {
'use strict';
const KS = window.KS;
const $ = id => document.getElementById(id);
const SVGNS = 'http://www.w3.org/2000/svg';

const S = {
  fas: 'start', niva: 1, idx: -1, stjarnor: 0, prov: 0,
  stallMinut: 0, svar: [], rattIndex: -1, ljud: true, klar: false, timer: null
};
window.__game = { S, vinklar, startaNiva, nasta, stallTill, svaraKlar, tryckSvar };

/* ---------- verktyg ---------- */
function tal2(s) { return parseInt(s, 10); }
function vinklar(h, m) { return { timvinkel: (h % 12) * 30 + m * 0.5, minvinkel: m * 6 }; }
function slumpa(a) { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; } return r; }
function uppgifter(niva) { return KS.uppgifter.filter(u => u.niva === niva); }
function nivaObj(n) { return KS.nivaer.find(nv => nv.nr === n); }

function saga(text) {
  if (window.__rost && S.ljud) window.__rost(text);
  else if (!window.__rost) console.warn('saknar mp3:', text);
}
function lasTid(text, minMs, fardig) {
  saga(text);
  const start = Date.now();
  const min = minMs || 1200;
  (function vanta() {
    const spelar = window.__rostSpelar && window.__rostSpelar();
    if ((Date.now() - start >= min && !spelar) || Date.now() - start > 5000) fardig();
    else setTimeout(vanta, 150);
  })();
}

/* ---------- Kotten: egen SVG med fem uttryck ---------- */
function kotten(uttryck) {
  const mun = {
    glad: '<path d="M38 52 Q50 64 62 52" fill="none" stroke="#4A2E19" stroke-width="4" stroke-linecap="round"/>',
    hejar: '<ellipse cx="50" cy="55" rx="9" ry="7" fill="#4A2E19"/>',
    tanker: '<path d="M36 54 Q50 50 64 54" fill="none" stroke="#4A2E19" stroke-width="4" stroke-linecap="round"/>',
    forvanad: '<circle cx="50" cy="55" r="6" fill="#4A2E19"/>',
    stjarna: '<path d="M38 52 Q50 66 62 52" fill="none" stroke="#4A2E19" stroke-width="5" stroke-linecap="round"/>'
  }[uttryck] || '';
  const ogon = uttryck === 'stjarna'
    ? '<g><path d="M33 38 l3 6 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" fill="#F4B942"/><path d="M57 38 l3 6 7 1 -5 5 1 7 -6 -4 -6 4 1 -7 -5 -5 7 -1z" fill="#F4B942"/></g>'
    : '<circle cx="35" cy="40" r="9" fill="#FFFFFF"/><circle cx="65" cy="40" r="9" fill="#FFFFFF"/>' +
      '<circle cx="' + (uttryck === 'tanker' ? 37 : 35) + '" cy="' + (uttryck === 'forvanad' ? 42 : 40) + '" r="4.5" fill="#2B2118"/>' +
      '<circle cx="' + (uttryck === 'tanker' ? 63 : 65) + '" cy="' + (uttryck === 'forvanad' ? 42 : 40) + '" r="4.5" fill="#2B2118"/>';
  return '<svg viewBox="0 0 100 100" class="kotte" role="img" aria-label="Kotten">' +
    '<path d="M50 6 L86 78 A36 14 0 0 1 14 78 Z" fill="#8C5A2B"/>' +
    '<path d="M50 6 L60 78 L14 78 Z" fill="#A06B33"/>' +
    '<path d="M50 14 L44 30 M50 14 L57 32 M50 26 L40 44 M50 26 L61 46 M50 40 L37 60 M50 40 L64 62" stroke="#6E4420" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="50" cy="78" rx="36" ry="14" fill="#7A4A22"/>' + ogon + mun + '</svg>';
}

/* ---------- ljud utan filer (endast mjuka blip via WebAudio vid tryck) ---------- */
let AC = null;
function blip(frek, langd) {
  if (!S.ljud) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = 'triangle'; o.frequency.value = frek;
    g.gain.setValueAtTime(0.06, AC.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + (langd || 0.12));
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + (langd || 0.12));
  } catch (e) { /* ljud är aldrig krav */ }
}

/* ---------- klockan (SVG) ---------- */
function polar(grad, radie) { const r = grad * Math.PI / 180; return [200 + radie * Math.sin(r), 200 - radie * Math.cos(r)]; }
function ritaKlock(v, h, m, opt) {
  opt = opt || {};
  let s = '';
  s += '<circle cx="200" cy="200" r="186" fill="#FFFDF6" stroke="#E3D6BE" stroke-width="4"/>';
  for (let i = 0; i < 60; i++) {
    const kvart = i % 5 === 0;
    const [x1, y1] = polar(i * 6, kvart ? 168 : 176);
    const [x2, y2] = polar(i * 6, 180);
    s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
      '" stroke="' + (kvart ? '#5A5148' : '#C9BCA4') + '" stroke-width="' + (kvart ? 5 : 2) + '" stroke-linecap="round"/>';
  }
  for (let t = 1; t <= 12; t++) {
    const [x, y] = polar(t * 30, 138);
    s += '<text x="' + x.toFixed(1) + '" y="' + (y + 11).toFixed(1) + '" text-anchor="middle" font-size="34" font-weight="700" fill="#3A3335" font-family="inherit">' + t + '</text>';
  }
  const vT = vinklar(h, m);
  const [hx, hy] = polar(vT.timvinkel, 88), [hx2, hy2] = polar(vT.timvinkel + 180, 22);
  const [mx, my] = polar(vT.minvinkel, 146), [mx2, my2] = polar(vT.minvinkel + 180, 26);
  s += '<line x1="' + hx2.toFixed(1) + '" y1="' + hy2.toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + hy.toFixed(1) +
    '" stroke="#3A3335" stroke-width="12" stroke-linecap="round"/>';
  s += '<line id="minvisare" x1="' + mx2.toFixed(1) + '" y1="' + my2.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y2="' + my.toFixed(1) +
    '" stroke="#0E7C7B" stroke-width="8" stroke-linecap="round"/>';
  s += '<circle cx="200" cy="200" r="10" fill="#0E7C7B"/>';
  if (opt.malMinut != null) {
    const [px, py] = polar(opt.malMinut * 6, 152);
    s += '<circle id="malring" class="puls" cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="24" fill="none" stroke="#E76F51" stroke-width="6"/>';
  }
  v.innerHTML = s;
}

/* ---------- minutband (nivå 3) ---------- */
function ritaBand(v, delta) {
  const W = 560, steg = (W - 100) / 60;
  const sluta = 40 + delta * steg;
  let s = '<rect x="0" y="0" width="560" height="72" fill="none"/>';
  s += '<circle cx="40" cy="46" r="9" fill="#3A3335"/><text x="40" y="24" text-anchor="middle" font-size="22" font-weight="700" fill="#3A3335">0</text>';
  s += '<line x1="40" y1="46" x2="' + sluta.toFixed(1) + '" y2="46" stroke="#0E7C7B" stroke-width="7" stroke-linecap="round"/>';
  s += '<path d="M' + (sluta - 12).toFixed(1) + ' 34 L' + sluta.toFixed(1) + ' 46 L' + (sluta - 12).toFixed(1) + ' 58" fill="none" stroke="#0E7C7B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
  s += '<circle cx="' + sluta.toFixed(1) + '" cy="46" r="10" class="puls" fill="#E76F51"/>';
  s += '<text x="' + ((40 + sluta) / 2).toFixed(1) + '" y="24" text-anchor="middle" font-size="24" font-weight="700" fill="#0E7C7B">' + delta + ' min</text>';
  for (let m = 15; m < delta; m += 15) {
    const x = 40 + m * steg;
    s += '<line x1="' + x.toFixed(1) + '" y1="38" x2="' + x.toFixed(1) + '" y2="54" stroke="#C9BCA4" stroke-width="3"/>';
  }
  v.innerHTML = s;
}

/* ---------- skärmar ---------- */
function visaStart() {
  S.fas = 'start';
  $('startskarm').hidden = false; $('spel').hidden = true; $('ruta').hidden = true; $('nivaVal').hidden = true; $('hud').hidden = true;
  $('startkotte').innerHTML = kotten('hejar');
}
function startaNiva(n) {
  S.fas = 'spel'; S.niva = n; S.idx = -1;
  $('startskarm').hidden = true; $('spel').hidden = false; $('ruta').hidden = true; $('nivaVal').hidden = true; $('hud').hidden = false;
  $('nivaKnapp').textContent = String(n);
  saga(nivaObj(n).intro);
  window.skolappar && window.skolappar.event && window.skolappar.event('level', n);
  nasta();
}
function visaNivaVal() {
  $('nivaVal').hidden = false;
}
function nasta() {
  S.prov = 0; S.klar = false;
  const lista = uppgifter(S.niva);
  S.idx++;
  if (S.idx >= lista.length) { nivaKlar(); return; }
  const u = lista[S.idx];
  const niva = nivaObj(S.niva);
  $('fraga').textContent = '';
  $('forklaring').textContent = '';
  $('svarsrad').innerHTML = '';
  $('klarrad').hidden = true;
  $('bandrad').hidden = true;
  if (S.niva === 1) {
    $('fraga').textContent = KS.fraser.fraga;
    saga(KS.fraser.fraga);
    ritaKlock($('klocka'), tal2(u.tid.slice(0, 2)), tal2(u.tid.slice(3, 5)), {});
    const alt = slumpa([u.tid].concat(u.fel));
    S.rattIndex = alt.indexOf(u.tid);
    byggSvar(alt);
  } else if (S.niva === 2) {
    const t = KS.tidTillText(u.mal);
    $('fraga').textContent = 'Ställ klockan på ' + u.mal.replace(':', '.') + '.';
    saga('Ställ klockan på ' + t + '.');
    S.stallMinut = tal2(u.start.slice(3, 5));
    ritaKlock($('klocka'), tal2(u.mal.slice(0, 2)), S.stallMinut, {});
    $('klarrad').hidden = false;
  } else {
    const t = KS.tidTillText(u.start);
    const d = KS.deltaTillText(u.delta);
    const fraga = 'Klockan är ' + u.start.replace(':', '.') + '. Vad visar den om ' + u.delta + ' minuter?';
    $('fraga').textContent = fraga;
    saga('Klockan är ' + t + '. Vad visar den om ' + d + ' minuter?');
    ritaKlock($('klocka'), tal2(u.start.slice(0, 2)), tal2(u.start.slice(3, 5)), {});
    ritaBand($('band'), u.delta);
    $('bandrad').hidden = false;
    const alt = slumpa([u.ratt].concat(u.fel));
    S.rattIndex = alt.indexOf(u.ratt);
    byggSvar(alt);
  }
  $('prickar').textContent = '●'.repeat(S.idx) + '○'.repeat(lista.length - S.idx);
  window.skolappar && window.skolappar.event && window.skolappar.event('round_start');
}

function byggSvar(alt) {
  const rad = $('svarsrad');
  rad.innerHTML = '';
  alt.forEach((tid, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'svar'; b.textContent = tid.replace(':', '.');
    b.setAttribute('aria-label', 'Klockan ' + tid.replace(':', '.'));
    b.addEventListener('click', () => tryckSvar(i, b));
    rad.appendChild(b);
  });
  S.svar = alt;
}

/* ---------- svar ---------- */
function tryckSvar(i, knapp) {
  if (S.fas !== 'spel' || S.klar) return;
  blip(440, 0.08);
  if (i === S.rattIndex) rattSvar(knapp);
  else felSvar(knapp);
}
function rattSvar(knapp) {
  S.klar = true;
  const u = uppgifter(S.niva)[S.idx];
  if (knapp) knapp.classList.add('ratt');
  $('kottenSpel').innerHTML = kotten('stjarna');
  let forkl = '';
  if (S.niva === 1) forkl = 'Klockan är ' + KS.tidTillText(u.tid) + '.';
  if (S.niva === 2) forkl = 'Klockan är ' + KS.tidTillText(u.mal) + '. Timvisaren står strax efter ' + tal2(u.mal.slice(0, 2)) + '.';
  if (S.niva === 3) forkl = 'Från ' + KS.tidTillText(u.start) + ' räknar du ' + KS.deltaTillText(u.delta) + ' minuter. Det blir ' + KS.tidTillText(u.ratt) + '.';
  const stjarna = S.prov === 0;
  if (stjarna) { S.stjarnor++; blip(880, 0.18); setTimeout(() => blip(1320, 0.22), 120); }
  $('stjarnText').textContent = String(S.stjarnor);
  $('forklaring').textContent = (stjarna ? '★ ' : '') + forkl;
  saga(KS.fraser.ratt);
  window.setTimeout(() => lasTid(forkl, 1200, nasta), 900);
}
function felSvar(knapp) {
  S.prov++;
  $('kottenSpel').innerHTML = kotten('forvanad');
  blip(220, 0.15);
  if (knapp) knapp.classList.add('fel');
  if (S.prov === 1) {
    $('forklaring').textContent = 'Nästan. Prova igen.';
    saga(KS.fraser.fel1);
  } else {
    $('forklaring').textContent = KS.fraser.fel2;
    saga(KS.fraser.fel2);
    window.skolappar && window.skolappar.event && window.skolappar.event('hint');
    const ratt = (S.niva === 2) ? null : S.svar[S.rattIndex];
    if (ratt) {
      const knappar = document.querySelectorAll('#svarsrad .svar');
      knappar.forEach(k => { if (k.textContent === ratt.replace(':', '.')) k.classList.add('puls'); });
    } else if (S.niva === 2) {
      const u = uppgifter(S.niva)[S.idx];
      ritaKlock($('klocka'), tal2(u.mal.slice(0, 2)), S.stallMinut, { malMinut: tal2(u.mal.slice(3, 5)) });
    }
  }
  window.setTimeout(() => { if (knapp) knapp.classList.remove('fel'); }, 600);
}

/* ---------- nivå 2: ställa klockan ---------- */
function stallTill(m) {
  S.stallMinut = ((m % 60) + 60) % 60;
  const u = uppgifter(S.niva)[S.idx];
  ritaKlock($('klocka'), tal2(u.mal.slice(0, 2)), S.stallMinut, S.prov >= 2 ? { malMinut: tal2(u.mal.slice(3, 5)) } : {});
}
function kopplaDraKlocka() {
  const v = $('klocka');
  let drar = false;
  function minutFranEvent(e) {
    const r = v.getBoundingClientRect();
    const skala = 400 / r.width;
    const x = (e.clientX - r.left) * skala - 200, y = (e.clientY - r.top) * skala - 200;
    let grad = Math.atan2(x, -y) * 180 / Math.PI;
    if (grad < 0) grad += 360;
    return Math.round(grad / 30) * 5 % 60;
  }
  v.addEventListener('pointerdown', e => { if (S.fas === 'spel' && S.niva === 2) { drar = true; try { v.setPointerCapture(e.pointerId); } catch (err) { /* syntetiska händelser har ingen pekare */ } stallTill(minutFranEvent(e)); } });
  v.addEventListener('pointermove', e => { if (drar) { e.preventDefault(); stallTill(minutFranEvent(e)); } });
  function slapp() { drar = false; }
  v.addEventListener('pointerup', slapp); v.addEventListener('pointercancel', slapp); v.addEventListener('pointerleave', slapp);
}
function svaraKlar() {
  if (S.fas !== 'spel' || S.niva !== 2 || S.klar) return;
  const u = uppgifter(S.niva)[S.idx];
  if (S.stallMinut === tal2(u.mal.slice(3, 5))) rattSvar(null);
  else felSvar(null);
}

/* ---------- klar / slut ---------- */
function nivaKlar() {
  saga(KS.fraser['klar' + S.niva]);
  $('kottenSpel').innerHTML = kotten('hejar');
  if (S.niva < 3) {
    const nastaNiva = S.niva + 1;
    $('forklaring').textContent = 'Nivå ' + S.niva + ' är klar! Tryck vidare.';
    window.setTimeout(() => startaNiva(nastaNiva), 1800);
  } else {
    S.fas = 'slut';
    window.skolappar && window.skolappar.event && window.skolappar.event('round_done', Math.round(100 * S.stjarnor / 15));
    $('rutaText').textContent = 'Alla nivåer är klara!';
    $('rutaSiffra').textContent = '★ ' + S.stjarnor + ' av 15';
    $('ruta').hidden = false;
    saga(KS.fraser.slut);
  }
}

/* ---------- kopplingar ---------- */
function koppla() {
  $('spela').addEventListener('click', () => { blip(660, 0.1); startaNiva(1); });
  $('nivaKnapp').addEventListener('click', visaNivaVal);
  $('ljud').addEventListener('click', () => {
    S.ljud = !S.ljud;
    $('ljud').textContent = S.ljud ? '🔊' : '🔇';
    $('ljud').setAttribute('aria-pressed', String(S.ljud));
    $('ljud').setAttribute('aria-label', S.ljud ? 'Stäng av ljudet' : 'Sätt på ljudet');
    if (!S.ljud) window.skolappar && window.skolappar.event && window.skolappar.event('sound_off');
  });
  $('stangNivaVal').addEventListener('click', () => { $('nivaVal').hidden = true; });
  document.querySelectorAll('#nivaVal .nivaknapp').forEach(k => {
    k.addEventListener('click', () => { S.stjarnor = 0; $('stjarnText').textContent = '0'; startaNiva(tal2(k.dataset.niva)); });
  });
  $('klar').addEventListener('click', svaraKlar);
  $('igen').addEventListener('click', () => { S.stjarnor = 0; $('stjarnText').textContent = '0'; startaNiva(1); });
  kopplaDraKlocka();
  document.addEventListener('keydown', e => {
    if (S.fas !== 'spel' || S.niva !== 2) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); stallTill(S.stallMinut + 5); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); stallTill(S.stallMinut - 5); }
    if (e.key === 'Enter') { e.preventDefault(); svaraKlar(); }
  });
  document.addEventListener('pointerdown', () => { if (window.__rostVakna) window.__rostVakna(); }, { once: true });
}

document.addEventListener('DOMContentLoaded', () => {
  $('startkotte').innerHTML = kotten('hejar');
  $('kottenSpel').innerHTML = kotten('tanker');
  $('rutaKotte').innerHTML = kotten('stjarna');
  $('stjarnText').textContent = '0';
  visaStart();
  koppla();
});
})();
