/* data.js – Näringsväven. Ekosystem och energins flöde, biologi åk 7–9.
   Verifieras av verify.cjs mot en handskriven dietstabell (oberoende av appens logik). */
(function () {
  'use strict';

  /* ---------- organismerna ---------- */
  const ORG = {
    sol:    'Solen',
    gras:   'Gräs',
    klover: 'Klöver',
    blomma: 'Blomma',
    tall:   'Tall',
    larv:   'Larv',
    bladlus:'Bladlus',
    sork:   'Sork',
    hare:   'Hare',
    fagel:  'Fågel',
    uggla:  'Uggla',
    rav:    'Räv'
  };

  /* ---------- producenter (fångar solens energi) ---------- */
  const PRODUCENTER = ['gras', 'klover', 'blomma', 'tall'];

  /* ---------- vem äter vem (EATS[konsument] = det den äter) ----------
     Verklig diet: larv äter blad och barr, bladlus suger växtsaft, sork och hare
     äter gräs och klöver, småfågel äter larv och bladlus, uggla äter sork,
     räv äter hare, sork och fågel. */
  const EATS = {
    larv:    ['tall', 'blomma'],
    bladlus: ['gras', 'blomma'],
    sork:    ['gras', 'klover'],
    hare:    ['gras', 'klover'],
    fagel:   ['larv', 'bladlus'],
    uggla:   ['sork'],
    rav:     ['hare', 'sork', 'fagel']
  };

  /* ---------- energin: en tiondel förs vidare till nästa nivå ---------- */
  const ENERGI_START = 10000;

  /* ---------- uppgifterna ----------
     kedja = rätt näringskedja (producent först). ruta = brickorna i lådan.
     Nivå 1–2: bygg kedjan. Nivå 3: bygg kedjan och svara på energifrågan.
     Nivå 3 har eget energiStart (en tiondel per steg). */
  const UPPGIFTER = [
    /* Nivå 1 – två led: en producent och en växtätare (tre brickor) */
    { niva:1, kedja:['gras','hare'],    ruta:['gras','hare','fagel'] },
    { niva:1, kedja:['klover','sork'],  ruta:['klover','sork','uggla'] },
    { niva:1, kedja:['tall','larv'],    ruta:['tall','larv','rav'] },
    { niva:1, kedja:['blomma','bladlus'], ruta:['blomma','bladlus','sork'] },
    { niva:1, kedja:['gras','sork'],    ruta:['gras','sork','fagel'] },

    /* Nivå 2 – tre led: producent, växtätare och en köttätare (fem brickor, lockbeten) */
    { niva:2, kedja:['gras','sork','uggla'],   ruta:['gras','sork','uggla','larv','blomma'] },
    { niva:2, kedja:['gras','hare','rav'],     ruta:['gras','hare','rav','blomma','uggla'] },
    { niva:2, kedja:['tall','larv','fagel'],   ruta:['tall','larv','fagel','gras','uggla'] },
    { niva:2, kedja:['blomma','bladlus','fagel'], ruta:['blomma','bladlus','fagel','klover','sork'] },
    { niva:2, kedja:['klover','hare','rav'],   ruta:['klover','hare','rav','blomma','uggla'] },

    /* Nivå 3 – tre led + energifråga: hur mycket når den sista nivån? */
    { niva:3, kedja:['gras','sork','uggla'],   ruta:['gras','sork','uggla','larv','blomma'],      energiStart:10000 },
    { niva:3, kedja:['gras','hare','rav'],     ruta:['gras','hare','rav','blomma','uggla'],        energiStart:20000 },
    { niva:3, kedja:['tall','larv','fagel'],   ruta:['tall','larv','fagel','gras','uggla'],       energiStart:30000 },
    { niva:3, kedja:['blomma','bladlus','fagel'], ruta:['blomma','bladlus','fagel','klover','sork'], energiStart:40000 },
    { niva:3, kedja:['klover','hare','rav'],   ruta:['klover','hare','rav','blomma','uggla'],     energiStart:50000 }
  ];

  /* ---------- hjälpare som bygger EXAKT de meningar appen säger ---------- */
  function FMT(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  }

  function kedjeText(u) {
    return u.kedja.map((k) => ORG[k]).join(' → ');
  }

  /* förklaringen efter en rätt byggd kedja */
  function forklaringsText(u) {
    return 'Rätt! ' + kedjeText(u) + '. Energin går vidare ett steg i taget, och bara en tiondel följer med till nästa nivå.';
  }

  /* energifrågan i nivå 3: hur mycket når den sista nivån? */
  function energifragaText(u) {
    const start = u.energiStart || ENERGI_START;
    const topp = ORG[u.kedja[u.kedja.length - 1]];
    return 'Växten fångade ' + FMT(start) + ' energienheter. En tiondel förs vidare till varje nivå. Hur mycket energi når ' + topp.toLowerCase() + '?';
  }

  /* de tre talkorten i nivå 3 */
  function energikort(u) {
    const start = u.energiStart || ENERGI_START;
    const ratt = start / 100;
    return [start / 1000, ratt, start / 10]; /* tio gånger för litet, rätt, tio gånger för stort */
  }

  function energirattText(u) {
    const start = u.energiStart || ENERGI_START;
    return 'Rätt! ' + FMT(start) + ' → ' + FMT(start / 10) + ' → ' + FMT(start / 100) +
      '. En tiondel av energin går förlorad som värme för varje steg, så högst upp finns minst kvar.';
  }

  /* energiraden som visas på en färdig kedja – räknas ur uppgiftens egen startenergi */
  function energiledText(u) {
    const start = u.energiStart || ENERGI_START;
    const steg = [];
    for (let i = 0; i < u.kedja.length; i++) steg.push(FMT(start / Math.pow(10, i)));
    return 'Energi: ' + steg.join(' → ') + ' enheter.';
  }

  const FRASER = {
    start: 'Näringsväven. Bygg en näringskedja från solen: tryck på växterna och djuren i rätt ordning, så att varje led äter ledet före. Rätt kedja ger en stjärna, och fel kostar inget – prova igen.',
    niva: ['Nivå 1. Bygg en kedja med en växt och ett djur.',
           'Nivå 2. Nu är kedjan längre: växt, växtätare och en köttätare.',
           'Nivå 3. Bygg kedjan och svara sedan på hur mycket energi som når högst upp.'],
    fraga: ['Tryck först på växten som fångar solens energi, sedan på djuret som äter den.',
            'Tryck på växten, sedan på växtätaren och sist på köttätaren som fångar den.',
            'Bygg näringskedjan: växt, växtätare och köttätare.'],
    fel1: 'Nästan. Ett led äter inte det som står före det – byt plats på brickorna.',
    fel2: 'Titta på den bricka som pulserar. Den hör till kedjan.',
    ledtrad: 'Tryck på den bricka som pulserar.',
    ofyllt: 'Fyll alla led i kedjan först.',
    energifel1: 'Inte riktigt. En tiondel förs vidare för varje nivå – räkna baklänges från växtens energi.',
    energifel2: 'En tiondel två steg upp. Dela växtens energi med hundra.',
    energiled: 'Bara en tiondel av energin följer med till nästa nivå. Resten blir värme.',
    klarniva: 'Nivån är klar!',
    klar: 'Alla nivåer klara!'
  };

  /* varje mening appen kan säga, i den ordning generate.py läser dem */
  function allaMeningar() {
    const ut = [FRASER.start];
    FRASER.niva.forEach((s) => ut.push(s));
    FRASER.fraga.forEach((s) => ut.push(s));
    ['fel1', 'fel2', 'ledtrad', 'ofyllt', 'energifel1', 'energifel2', 'energiled', 'klarniva', 'klar']
      .forEach((k) => ut.push(FRASER[k]));
    UPPGIFTER.forEach((u) => {
      ut.push(forklaringsText(u));
      if (u.niva === 3) { ut.push(energifragaText(u)); ut.push(energirattText(u)); }
    });
    return ut;
  }

  window.NV = {
    ORG, PRODUCENTER, EATS, UPPGIFTER, FRASER,
    ENERGI_START, FMT, kedjeText, forklaringsText,
    energifragaText, energikort, energirattText, energiledText, allaMeningar
  };
})();
