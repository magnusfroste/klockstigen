# Klockstigen – läs klockan, ställ klockan, räkna tiden

Matematik åk 4–6 (ålderskategori 3–6). **Tom cell: 0 av 199 godkända katalogappar tränar klockan/tid**
(admin-surface räkning 2026-12-05); hela kategorin "Klockan & tid" saknas.

## Kärnmekanik (källor)
Quizloop i Seterra-stil (svenska-utvecklare.md, rad 11: "Ren quiz-loop med karta/tabell, 10 per
omgång") kombinerat med de tre beprövade klockmekanikerna ur PappasAppars kategori "Klockan & tid"
(Djungeltid, Miniklubb): **lista ut vad klockan visar**, **ställa klockan på en given tid**, **räkna
ut tidsskillnaden**. Tre stora svarsbrickor eller en riktig vridbar visartavla, inget annat.

## Tre nivåer, fem uppgifter var (15 stjärnor)
1. **Vad visar klockan?** Analog visartavla (kottens ögon som visar vart handen pekar räcker inte –
   riktiga visare), tre digitala svar: hela och halva timmar, sedan kvartar (14:00, 14:15, 14:30 …).
2. **Ställ klockan!** Digital tid står (t.ex. 09:45); barnet drar minutvisaren (steg 5 min) och
   timvisaren sätts automatiskt relativt minutvisarens läge (9:45 ≠ timvisaren rak upp).
3. **Hur lång tid?** "Klockan är 14:20. Vad visar den om 35 minuter?" Minutband ritas under
   tavlan så förloppet syns; tre digitala svar, aldrig starttiden.

## Belöning
En stjärna per uppgift (bara på första försöket). Ruta i slutet: "Alla nivåer klara! ★ 15 av 15".

## Lgr22 (ordagrant ur get_curriculum)
- MA.4-6.3.2 — "Jämförelse, uppskattning och mätning av längd, area, massa, volym, tid och vinkel
  med standardiserade måttenheter samt enhetsbyten i samband med detta."
- MA.4-6.6.1 — "Strategier för att lösa matematiska problem i elevnära situationer."

## Varför det funkar på iPad
Visartavlan är en stor touchyta: minutvisaren dras med fingret, kvartmarkeringar snappar.
Allt på en skärm, ingen scroll.

## Testplan (mätbart)
- Hela rundan 15/15 spelad med `Input.dispatchTouchEvent` (äkte touch, inte klick), plus felvägen:
  fel 1 = uppmaning utan stjärnförlust, fel 2 = rätt bricka pulserar.
- **Klockbugg-klassen ur skills**: visarnas vinkel assertas numeriskt mot uppgiftens egen tid på
  varje runda (`timvinkel == (h % 12) * 30 + m * 0.5`, `minvinkel == m * 6`) i nivå 2 och 3 –
  inte bara "ett tryck poängsatt". Tre fyra rundor per nivå.
- `scrollHeight-innerHeight == 0` och `scrollWidth-innerWidth == 0` i 1024×768, 768×1024,
  390×844, 1440×900; minsta tryckyta 56 px (åldersband 3–6).
- Kottens hörn tomt (80×80 px) i start, spel och slut i tre storlekar.
- `node verify.cjs` 0 fel: varje uppgift har exakt ett rätt svar, svar 2/3 aldrig lika med rätt,
  nivå 3 svarar aldrig starttiden, rösttäckning 15/15 mp3 med fil (omni, attribution i appen),
  0 `speechSynthesis`, ordagrant Lgr22-citat.
- Kortbild 1200×900 i spel (nivå 2, visartavlan med dragen visare), ingen pålagt text.
