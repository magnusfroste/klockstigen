/* data.js – Klockstigen. Allt innehåll på ett ställe.
   Tre nivåer: läsa klockan, ställa visaren, räkna tiden.
   Tider skrivs "HH:MM" med 24-timmarsklocka och talade som ord av tidTillText(). */
window.KS = {
  nivaer: [
    { nr: 1, intro: 'Nivå ett. Vad visar klockan?', typ: 'las' },
    { nr: 2, intro: 'Nivå två. Ställ klockan. Dra den långa visaren.', typ: 'stall' },
    { nr: 3, intro: 'Nivå tre. Räkna tiden.', typ: 'rakna' }
  ],

  fraser: {
    start: 'Klockstigen. Läs klockan, ställ visarna och räkna tiden.',
    fraga: 'Vad visar klockan?',
    ratt: 'Rätt!',
    fel1: 'Nästan. Prova igen.',
    fel2: 'Titta. Visaren eller kortet ska hit.',
    klar1: 'Nivå ett är klar!',
    klar2: 'Nivå två är klar!',
    klar3: 'Nivå tre är klar!',
    slut: 'Alla nivåer är klara! Du kan klockan.'
  },

  /* Lgr22, ordagrant ur Skolverkets kursplan (hämtad via skolappars kurricelum-API). */
  lgr22: {
    'MA.4-6.3.2': 'Jämförelse, uppskattning och mätning av längd, area, massa, volym, tid och vinkel med standardiserade måttenheter samt enhetsbyten i samband med detta.',
    'MA.4-6.6.1': 'Strategier för att lösa matematiska problem i elevnära situationer.'
  },

  uppgifter: [
    /* ---------- nivå 1: vad visar klockan? (fel = klassiska läsfel) ---------- */
    { niva: 1, tid: '14:00', fel: ['13:00', '16:00'] },
    { niva: 1, tid: '07:30', fel: ['07:00', '08:30'] },
    { niva: 1, tid: '09:15', fel: ['03:15', '09:45'] },
    { niva: 1, tid: '16:45', fel: ['04:45', '16:15'] },
    { niva: 1, tid: '12:30', fel: ['06:30', '01:30'] },

    /* ---------- nivå 2: ställ klockan (start = var visaren börjar, aldrig målet) ---------- */
    { niva: 2, mal: '09:45', start: '12:00' },
    { niva: 2, mal: '03:10', start: '06:00' },
    { niva: 2, mal: '06:55', start: '09:00' },
    { niva: 2, mal: '11:20', start: '01:00' },
    { niva: 2, mal: '01:35', start: '05:00' },

    /* ---------- nivå 3: hur lång tid? (rätt = start + delta, aldrig start) ---------- */
    { niva: 3, start: '14:20', delta: 35, ratt: '14:55', fel: ['14:20', '15:55'] },
    { niva: 3, start: '08:05', delta: 50, ratt: '08:55', fel: ['08:05', '09:05'] },
    { niva: 3, start: '17:45', delta: 30, ratt: '18:15', fel: ['17:45', '18:45'] },
    { niva: 3, start: '10:10', delta: 25, ratt: '10:35', fel: ['10:10', '10:45'] },
    { niva: 3, start: '13:40', delta: 45, ratt: '14:25', fel: ['13:40', '14:40'] }
  ]
};

/* Talade tider: en enda källa, samma ord i app, röstgenerator och facit. */
window.KS.tidTillText = function (tid) {
  const TIM = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv',
    'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton', 'tjugo', 'tjugoett', 'tjugotvå', 'tjugotre'];
  const MIN = ['noll', 'en', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio',
    'elva', 'tolv', 'tretton', 'fjorton', 'femton', 'sexton', 'sjutton', 'arton', 'nitton'];
  const TIO = ['', '', 'tjugo', 'trettio', 'fyrtio', 'femtio', 'sextio', 'sjuttio', 'åttio', 'nittio'];
  function minOrd(m) {
    if (m < 20) return MIN[m];
    return TIO[Math.floor(m / 10)] + (m % 10 ? MIN[m % 10] : '');
  }
  const h = parseInt(tid.slice(0, 2), 10), m = parseInt(tid.slice(3, 5), 10);
  if (m === 0) return TIM[h];
  return TIM[h] + ' och ' + minOrd(m);
};

window.KS.deltaTillText = function (d) {
  return window.KS.tidTillText('00:' + String(d).padStart(2, '0')).replace(/^noll och /, '');
};
