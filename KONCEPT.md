# Näringsväven — koncept

**Mål (en sak):** bygga en näringskedja från solen genom växter och djur, och förstå att
energin blir mindre för varje led.

**Målgrupp:** biologi åk 7–9 (katalogens ålder 7–9). Ingen Kotten-figur i spelet – vuxnare ton.

**Kärnmekanik (touch först):** två tryck per val. Ketjuan visas som en rad kort: Solen (fast)
→ tomma rutor. Barnet trycker på en organism i lådan → den hamnar i första tomma ruta; trycker
på en fylld ruta → den går tillbaka. Kolla kontrollerar hela kedjan. Ingen dragning.

**En 5-minuterssession:** 15 uppgifter i tre nivåer, 5 per nivå, en stjärna per uppgift på första
försöket.

- Nivå 1: två led (en växt och en växtätare), tre brickor.
- Nivå 2: tre led (växt → växtätare → köttätare), fem brickor med lockbeten.
- Nivå 3: tre led + energifråga: hur mycket energi når den högsta nivån när bara en tiondel förs
  vidare för varje steg? Tre talkort (start/1000, start/100, start/10).

**Belöning barnet kan berätta om:** stjärnor per nivå och "Alla nivåer klara! 15 stjärnor av 15",
plus att energin skrivs ut på kedjan (t.ex. 10 000 → 1 000 → 100 enheter).

**Vad barnet lär:** energins väg genom ett ekosystem (producent → växtätare → köttätare),
riktningen i en näringskedja (varje led äter ledet före) och att en tiondel av energin förs vidare
per nivå – exakt "sambanden mellan populationer och tillgängliga resurser" och "energins flöden".

**Lgr22:** BI.7-9.1.3 (”Lokala och globala ekosystem. Sambanden mellan populationer och
tillgängliga resurser. Fotosyntes, cellandning, materiens kretslopp och energins flöden.”), citerat
ordagrant ur `get_curriculum`.

**Varför på iPad:** allt ritas i kod (SVG), allt ryms utan att rulla, tryckytorna är stora
(brickor ≥ 88 px, rutor ≥ 64 px), och frågan skrivs OCH läses upp med färdiga mp3-filer
(sv-SE-Sofie) så att appen fungerar med ljudet avstängt.

## Testplan (mätbara krav)

1. Spelbart med bara fingrar, riktiga touch-händelser (`Input.dispatchTouchEvent`).
2. Allt ryms på skärmen: `scrollHeight-innerHeight = 0` och `scrollWidth-innerWidth = 0` i
   1024×768, 768×1024, 390×844 och 1440×900 – mätt efter att startskärmen stängts.
3. Ingen talsyntes någonstans (`grep -c speechSynthesis` = 0), varje mening har en mp3-fil.
4. Direkt återkoppling och nytt försök utan straff; felval kostar ingen stjärna, efter två fel
   pulserar rätt bricka.
5. Ingen inloggning, ingen reklam, inga länkar ut, ingen spårning; kodsnutten
   `skolappar.org/kotten.js` med och rapporterar `round_start`, `round_done`, `level`, `hint`,
   `sound_off`.
6. Korrekt faktа: varje kedja kontrolleras mot en handskriven dietstabell i `verify.cjs`
   (oberoende av appens logik), och lösningen bland brickorna är entydig.
7. Kortbild 1200×900 (4:3) från ett spelmoment, inget pålagt.

## Validering (go/no-go)

- (a) Skulle ett barn frivilligt spela 5 minuter? Ja – två tryck per val, omedelbar återkoppling,
  korta nivåer och en tydlig belöning. Nära syskonappar (Grundämnesjakten, Energikedjan) har
  samma loop och är spelade.
- (b) Träffar det ett verkligt kunskapskrav? Ja – BI.7-9.1.3, som mättes i 0 av 145 katalograder
  på admin-ytan 2026-12-01. Näringskedjor och energins flöde är ett av de mest förhörda momenten i
  biologi åk 7–9.
- (c) Teknisk risk: låg. Ren HTML/CSS/JS utan fysikmotor; kedjelogiken är en lista och en
  jämförelse, och alla uppgifter verifieras headless i `verify.cjs`.

**Beslut: GO.** (Ingen separat delegat-agent var tillgänglig i denna körning; kritiken gjordes
mot kunskapskravet, mekaniken och den tekniska risken ovan.)

## Kvar att göra i denna körning

- Generera mp3 (36 repliker), köra `verify.cjs`, speltesta i webbläsare med äkta touch,
  ta kortbild, skapa katalograd (pending) och skriva in i REGISTER.md.
