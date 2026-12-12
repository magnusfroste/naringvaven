# Näringsväven

Bygg näringskedjor från solen genom växter och djur – och se hur energin minskar för varje led. Biologi åk 7–9.

![Näringsväven](public/kort.png)

**Spela:** https://naringvaven.skolappar.org · **På Skolappar:** [skolappar.org/app/naringvaven](https://www.skolappar.org/app/naringvaven) · öppen källkod (MIT)

## Om appen

Näringsväven tränar energins väg genom ett ekosystem. Varje uppgift är en rad kort: Solen (fast) och sedan tomma rutor. Barnet trycker på en organism i lådan så hamnar den i första lediga ruta; trycker man på en fylld ruta töms den igen. Kolla kontrollerar hela kedjan.

Tre nivåer, fem uppgifter i varje:
• Nivå 1 – två led: en växt och en växtätare (tre brickor).
• Nivå 2 – tre led: växt → växtätare → köttätare, med lockbeten bland brickorna.
• Nivå 3 – tre led plus en energifråga: hur mycket energi når högsta nivån när bara en tiondel förs vidare för varje steg? Rätt talkort ger energiraden, till exempel 30 000 → 3 000 → 300 enheter.

Fel svar kostar ingen stjärna: appen förklarar först (”Nästan. Ett led äter inte det som står före det”), och efter två försök pulserar den bricka och den ruta som hör till kedjan. En stjärna per uppgift som klarats på första försöket, och en slutruta per nivå.

Appen lär: producenter och konsumenter, riktningen i en näringskedja (varje led äter ledet före), sambandet mellan populationer och tillgängliga resurser, och att en tiondel av energin förs vidare per trofinivå medan resten lämnar systemet som värme.

Allt ritas i kod och allt ljud är inspelat (svensk röst, mp3) – appen fungerar också med ljudet avstängt, för frågan står också som text. Ingen inloggning, ingen reklam, inga länkar ut. Källor: Skolverket Lgr22, centralt innehåll biologi åk 7–9 (BI.7-9.1.3).

## Läroplanen

Näringsväven följer Lgr22 och tränar det här centrala innehållet:

- **Biologi, åk 7–9 – Natur och miljö:** Lokala och globala ekosystem. Sambanden mellan populationer och tillgängliga resurser. Fotosyntes, cellandning, materiens kretslopp och energins flöden. (BI.7-9.1.3)

## Om Skolappar

Näringsväven är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Näringsväven körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
cd public && python3 -m http.server 8080
```

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
