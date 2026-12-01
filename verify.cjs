#!/usr/bin/env node
/* verify.cjs – kontrollerar Näringsvävens data, näringskedjor, energifrågor och röstdäckning.
   Kör: node verify.cjs  */
const fs = require('fs');
const path = require('path');

global.window = {};
require('./public/data.js');
const N = global.window.NV;
const app = fs.readFileSync(path.join(__dirname, 'public', 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(__dirname, 'public', 'index.html'), 'utf8');
const stemmer = JSON.parse(fs.readFileSync(path.join(__dirname, 'stemmer.json'), 'utf8'));

const fel = [];
const ok = (v, m) => { if (!v) fel.push(m); };

/* ---------- 1. OBEROENDE dietstabell (handskriven ur ekologin, inte ur appen) ----------
   Nycklarna nedan är skrivna för hand och jämförs mot appens EATS i stället för att
   appens tabell får bestämma vad som är sant. */
const FACIT = {
  producenter: ['gras', 'klover', 'blomma', 'tall'],
  ater: {
    larv: ['tall', 'blomma'],       // larven äter barr och blad
    bladlus: ['gras', 'blomma'],    // bladlusen suger växtsaft
    sork: ['gras', 'klover'],       // sorken äter gräs och klöver
    hare: ['gras', 'klover'],       // haren äter gräs och klöver
    fagel: ['larv', 'bladlus'],     // småfågeln äter larv och bladlus
    uggla: ['sork'],                // ugglan jagar sork
    rav: ['hare', 'sork', 'fagel']  // räven tar hare, sork och fågel
  }
};

ok(JSON.stringify([...N.PRODUCENTER].sort()) === JSON.stringify([...FACIT.producenter].sort()),
  'producentlistan stämmer inte med facit');
Object.keys(FACIT.ater).forEach((k) => {
  ok(N.EATS[k], `dieten saknar ${k}`);
  ok(JSON.stringify([...(N.EATS[k] || [])].sort()) === JSON.stringify([...FACIT.ater[k]].sort()),
    `dieten för ${k} stämmer inte med facit: ${JSON.stringify(N.EATS[k])}`);
});

const PROD = new Set(FACIT.producenter);
function giltig(seq) {
  if (!PROD.has(seq[0])) return false;
  for (let i = 1; i < seq.length; i++) {
    if (!(FACIT.ater[seq[i]] || []).includes(seq[i - 1])) return false;
  }
  return true;
}
function perms(arr, k) {
  const out = [];
  (function rec(cur, rest) {
    if (cur.length === k) { out.push(cur.slice()); return; }
    for (let i = 0; i < rest.length; i++) rec(cur.concat(rest[i]), rest.slice(0, i).concat(rest.slice(i + 1)));
  })([], arr);
  return out;
}

/* ---------- 2. varje uppgift: giltig kedja och EXAKT en lösning bland brickorna ---------- */
[1, 2, 3].forEach((n) => {
  const antal = N.UPPGIFTER.filter((u) => u.niva === n).length;
  ok(antal >= 4, `nivå ${n} har bara ${antal} uppgifter`);
});

N.UPPGIFTER.forEach((u, idx) => {
  ok(u.niva >= 1 && u.niva <= 3, `uppgift ${idx}: nivå utanför 1–3`);
  ok(giltig(u.kedja), `uppgift ${idx}: kedjan ${u.kedja.join('>')} följer inte dieten`);
  const unika = new Set(u.kedja);
  ok(unika.size === u.kedja.length, `uppgift ${idx}: samma organism två gånger i kedjan`);
  ok(PROD.has(u.kedja[0]), `uppgift ${idx}: kedjan börjar inte med en producent`);
  u.kedja.forEach((k) => ok(u.ruta.includes(k), `uppgift ${idx}: ${k} finns inte bland brickorna`));
  /* alla brickor som är med i kedjan måste vara med i rutan, och lösningen måste vara entydig */
  const losningar = perms(u.ruta, u.kedja.length).filter(giltig);
  ok(losningar.length === 1, `uppgift ${idx}: ${losningar.length} giltiga kedjor bland brickorna (ska vara 1): ${losningar.map((a) => a.join('>')).join(', ')}`);
  if (losningar.length === 1) {
    ok(losningar[0].join('>') === u.kedja.join('>'), `uppgift ${idx}: den enda lösningen är inte den avsedda`);
  }
  ok(new Set(u.ruta).size === u.ruta.length, `uppgift ${idx}: dubbel bricka i rutan`);
});

/* ---------- 3. nivå 3: energifrågan är entydig och räknas om oberoende ---------- */
N.UPPGIFTER.filter((u) => u.niva === 3).forEach((u, idx) => {
  ok(typeof u.energiStart === 'number' && u.energiStart % 100 === 0, `nivå 3 uppgift ${idx}: energiStart inte delbart med 100`);
  const ratt = u.energiStart / 100;              // en tiondel per steg, två steg upp
  const kort = N.energikort(u);
  ok(new Set(kort).size === 3, `nivå 3 uppgift ${idx}: talkorten är inte tre olika`);
  ok(kort.filter((v) => v === ratt).length === 1, `nivå 3 uppgift ${idx}: exakt ett kort ska vara rätt (${kort.join(',')} mot ${ratt})`);
  ok(ratt !== u.energiStart / 10 && ratt !== u.energiStart / 1000, `nivå 3 uppgift ${idx}: rätt svar sammanfaller med ett felkort`);
  /* frågan får inte avslöja svaret */
  ok(!N.energifragaText(u).includes(N.FMT(ratt)), `nivå 3 uppgift ${idx}: frågan skriver ut rätt svar`);
  /* energiraden måste räknas ur uppgiftens EGEN startenergi, inte ärvas */
  const rad = N.energiledText(u);
  ok(rad.includes(N.FMT(u.energiStart)) && rad.includes(N.FMT(ratt)),
    `nivå 3 uppgift ${idx}: energiraden stämmer inte med uppgiftens start (${rad})`);
});

/* nivå 1 och 2 använder standardstarten, och raden har ett steg per led */
N.UPPGIFTER.filter((u) => u.niva < 3).forEach((u, idx) => {
  ok(N.energiledText(u).includes(N.FMT(N.ENERGI_START)), `nivå ${u.niva} uppgift ${idx}: energiraden saknar startvärdet`);
});

/* ---------- 4. rösttäckning: varje mening appen säger finns som fil ---------- */
const behov = [...new Set(N.allaMeningar())];
behov.forEach((s) => ok(typeof s === 'string' && s.length > 0, 'tom mening i meningslistan'));
stemmer.forEach((s) => ok(behov.includes(s), `stemmer.json har en mening appen inte säger: ${s.slice(0, 40)}`));
behov.forEach((s) => ok(stemmer.includes(s), `meningen saknas i stemmer.json: ${s.slice(0, 40)}`));
ok(stemmer.length === behov.length, `stemmer.json har ${stemmer.length} rader, väntat ${behov.length}`);
const fragor = stemmer.filter((s) => s.endsWith('?')).length;
ok(fragor >= 5, `för få frågor i röstlistan: ${fragor}`);

const lines = fs.readFileSync(path.join(__dirname, 'public', 'ljud', 'lines.js'), 'utf8');
const map = JSON.parse(lines.replace(/^window\.__ROST\s*=\s*/, '').replace(/;\s*$/, ''));
stemmer.forEach((s) => ok(!!map[s], `mening saknar mp3-fil: ${s.slice(0, 40)}`));
ok(Object.keys(map).length === stemmer.length, `lines.js har ${Object.keys(map).length} nycklar, stemmer.json ${stemmer.length}`);

/* ---------- 5. ingen talsyntes, kodsnutten med, svenska ---------- */
['app.js', 'data.js', 'index.html', path.join('ljud', 'rosten.js')].forEach((f) => {
  const p = path.join(__dirname, 'public', f);
  ok(!/speechSynthesis/.test(fs.readFileSync(p, 'utf8')), `${f} innehåller speechSynthesis`);
});
ok(!/speechSynthesis/.test(app), 'app.js innehåller speechSynthesis');
ok(html.includes('skolappar.org/kotten.js'), 'kodsnutten kotten.js saknas');
ok(/lang="sv"/.test(html), 'html lang="sv" saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'favicon.svg')), 'favicon.svg saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'site.webmanifest')), 'site.webmanifest saknas');
ok(fs.existsSync(path.join(__dirname, 'public', 'kort.png')), 'kort.png (kortbilden) saknas');

/* ---------- 6. app.js ritar varje organism och bygger kedjan ---------- */
N.UPPGIFTER.forEach((u) => u.ruta.forEach((k) => ok(new RegExp(k + '\\s*:').test(app), `app.js saknar en ritning för ${k}`)));
ok(/function ritaScen/.test(app) && /function ritaBricka/.test(app), 'app.js saknar scenen eller brickorna');
ok(/data-slot/.test(app), 'app.js gör inte rutorna tryckbara');
ok(/__rost/.test(app) && !/speechSynthesis/.test(app), 'app.js ska tala med __rost och aldrig talsyntes');

console.log(`${N.UPPGIFTER.length} uppgifter, ${Object.keys(FACIT.ater).length} konsumenter, ${stemmer.length} meningar, ${fragor} frågor`);
if (fel.length) {
  console.log(fel.map((f) => '  FEL ' + f).join('\n'));
  console.log(`\n${fel.length} fel`);
  process.exit(1);
}
console.log('0 fel');
