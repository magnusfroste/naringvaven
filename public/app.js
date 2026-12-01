/* app.js – Näringsväven. Biologi åk 7–9: ekosystem och energins flöde (BI.7-9.1.3). */
(function () {
'use strict';
const N = window.NV;
const ORG = N.ORG, UPPGIFTER = N.UPPGIFTER, FRASER = N.FRASER;
const $ = (s) => document.querySelector(s);

const S = {
  niva: 1,
  upp: [], i: 0,
  slot: [],            // valda organismer per ruta (nyckel eller null)
  stjarnor: [0, 0, 0],
  fel: 0,
  lage: 'spel',        // 'spel' | 'energi' | 'ruta'
  ljud: true,
  klar: false,
  energisvarat: false,
  puls: [],            // nycklar/„slot:k" som pulserar
  last: 0
};

/* ---------- röst: bara färdiga mp3-filer, ingen talsyntes ---------- */
function tala(text) {
  if (!S.ljud || !text) return;
  if (window.__rost && window.__rost(text)) return;
  console.warn('saknar mp3:', text);
}

/* ---------- Kotten (egen SVG, fem uttryck) ---------- */
function kotten(uttryck) {
  const mun = { glad: 'M40 62 q20 16 40 0', tanker: 'M44 64 q16 8 32 -2', hejar: 'M38 60 q22 22 44 0', firar: 'M36 58 q24 26 48 0', nyfiken: 'M46 64 a10 10 0 0 0 20 0' }[uttryck] || 'M40 62 q20 16 40 0';
  const blick = uttryck === 'tanker' ? 'translate(-4,-3)' : uttryck === 'nyfiken' ? 'translate(4,2)' : '';
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Kotten">
    <ellipse cx="60" cy="46" rx="30" ry="34" fill="#8A5A33"/>
    <ellipse cx="60" cy="40" rx="24" ry="26" fill="#A97245"/>
    <path d="M30 30 q6 -18 20 -14 q-2 12 -8 18z" fill="#8A5A33"/>
    <path d="M90 30 q-6 -18 -20 -14 q2 12 8 18z" fill="#8A5A33"/>
    <circle cx="60" cy="86" r="20" fill="#8A5A33"/>
    <circle cx="60" cy="84" r="16" fill="#A97245"/>
    <g transform="${blick}">
      <circle cx="48" cy="44" r="9" fill="#fff"/><circle cx="72" cy="44" r="9" fill="#fff"/>
      <circle cx="48" cy="45" r="4.6" fill="#2C2A26"/><circle cx="72" cy="45" r="4.6" fill="#2C2A26"/>
    </g>
    <circle cx="36" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <circle cx="84" cy="58" r="4" fill="#E7A98F" opacity=".7"/>
    <path d="${mun}" stroke="#5C3A20" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
}

/* ---------- alla organismer ritade i kod, särskilda silhuetter ---------- */
const ART = {
  sol: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Solen"><g stroke="#E8A21B" stroke-width="5" stroke-linecap="round">
      <line x1="50" y1="4" x2="50" y2="18"/><line x1="50" y1="82" x2="50" y2="96"/>
      <line x1="4" y1="50" x2="18" y2="50"/><line x1="82" y1="50" x2="96" y2="50"/>
      <line x1="17" y1="17" x2="27" y2="27"/><line x1="73" y1="73" x2="83" y2="83"/>
      <line x1="83" y1="17" x2="73" y2="27"/><line x1="27" y1="73" x2="17" y2="83"/></g>
      <circle cx="50" cy="50" r="26" fill="#F5C64A"/></svg>`,
  gras: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Gräs"><g stroke="#3F8A4C" stroke-width="7" stroke-linecap="round" fill="none">
      <path d="M28 92 C26 60 30 42 40 24"/><path d="M50 92 C50 58 50 38 50 18"/><path d="M72 92 C74 60 70 42 60 24"/>
      <path d="M40 92 C38 66 40 54 46 40"/><path d="M60 92 C62 66 60 54 54 40"/></g></svg>`,
  klover: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Klöver"><line x1="50" y1="52" x2="50" y2="92" stroke="#3F8A4C" stroke-width="6" stroke-linecap="round"/>
      <circle cx="36" cy="40" r="17" fill="#4E9E5B"/><circle cx="64" cy="40" r="17" fill="#4E9E5B"/><circle cx="50" cy="60" r="17" fill="#3F8A4C"/></svg>`,
  blomma: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Blomma"><line x1="50" y1="56" x2="50" y2="94" stroke="#3F8A4C" stroke-width="6" stroke-linecap="round"/>
      <g><ellipse cx="50" cy="20" rx="13" ry="18" fill="#E480B8"/><ellipse cx="50" cy="60" rx="13" ry="18" fill="#E480B8"/>
      <ellipse cx="30" cy="40" rx="18" ry="13" fill="#F0A6CE"/><ellipse cx="70" cy="40" rx="18" ry="13" fill="#F0A6CE"/>
      <circle cx="50" cy="40" r="12" fill="#F5C64A"/></g></svg>`,
  tall: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Tall"><rect x="45" y="66" width="10" height="28" fill="#8A5A33"/>
      <path d="M50 8 L74 42 H26z" fill="#2F6E3C"/><path d="M50 24 L78 60 H22z" fill="#37804A"/></svg>`,
  larv: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Larv"><circle cx="26" cy="52" r="13" fill="#7FA84B"/><circle cx="45" cy="50" r="14" fill="#8FBB57"/>
      <circle cx="66" cy="48" r="15" fill="#7FA84B"/><circle cx="85" cy="46" r="14" fill="#8FBB57"/>
      <circle cx="87" cy="40" r="3" fill="#2C2A26"/><path d="M96 46 l8 -4" stroke="#2C2A26" stroke-width="2.5"/><path d="M14 52 l-8 3" stroke="#2C2A26" stroke-width="2.5"/></svg>`,
  bladlus: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Bladlus"><ellipse cx="52" cy="56" rx="20" ry="26" fill="#8FB84E"/>
      <circle cx="52" cy="26" r="11" fill="#7FA84B"/><circle cx="48" cy="24" r="2.4" fill="#2C2A26"/><circle cx="56" cy="24" r="2.4" fill="#2C2A26"/>
      <path d="M46 14 l-6 -12" stroke="#6E8F3C" stroke-width="3"/><path d="M58 14 l6 -12" stroke="#6E8F3C" stroke-width="3"/>
      <g stroke="#6E8F3C" stroke-width="3" stroke-linecap="round"><line x1="34" y1="46" x2="18" y2="38"/><line x1="34" y1="58" x2="16" y2="58"/>
      <line x1="36" y1="70" x2="20" y2="78"/><line x1="70" y1="46" x2="86" y2="38"/><line x1="72" y1="70" x2="88" y2="78"/></g></svg>`,
  sork: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Sork"><ellipse cx="50" cy="62" rx="34" ry="24" fill="#8C7A66"/>
      <circle cx="50" cy="34" r="22" fill="#9B8A76"/><circle cx="28" cy="26" r="11" fill="#8C7A66"/><circle cx="72" cy="26" r="11" fill="#8C7A66"/>
      <circle cx="43" cy="34" r="3.4" fill="#2C2A26"/><circle cx="57" cy="34" r="3.4" fill="#2C2A26"/><circle cx="50" cy="43" r="4" fill="#E7A98F"/>
      <path d="M84 62 q16 4 12 18" stroke="#8C7A66" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  hare: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Hare"><ellipse cx="48" cy="66" rx="30" ry="20" fill="#B8A98F"/>
      <circle cx="66" cy="42" r="18" fill="#C6B79C"/><ellipse cx="58" cy="18" rx="6" ry="18" fill="#B8A98F"/><ellipse cx="74" cy="18" rx="6" ry="18" fill="#B8A98F"/>
      <circle cx="72" cy="40" r="3.2" fill="#2C2A26"/><circle cx="72" cy="48" r="3" fill="#D98C8C"/><circle cx="22" cy="72" r="8" fill="#EDE7DA"/>
      <g stroke="#B8A98F" stroke-width="4" stroke-linecap="round"><line x1="34" y1="82" x2="30" y2="92"/><line x1="54" y1="82" x2="58" y2="92"/></g></svg>`,
  fagel: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Fågel"><ellipse cx="46" cy="58" rx="30" ry="24" fill="#5E86B8"/>
      <circle cx="66" cy="38" r="17" fill="#6E96C6"/><path d="M74 36 l14 5 l-14 6z" fill="#E08A2E"/>
      <circle cx="70" cy="34" r="3.4" fill="#2C2A26"/>
      <path d="M22 54 q22 4 34 22 q-24 6 -34 -22z" fill="#4B70A0"/><path d="M36 82 l-4 12 M50 82 l4 12" stroke="#E08A2E" stroke-width="3"/></svg>`,
  uggla: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Uggla"><ellipse cx="50" cy="56" rx="34" ry="36" fill="#8A6B4A"/>
      <path d="M22 24 l-2 -16 l16 8z" fill="#8A6B4A"/><path d="M78 24 l2 -16 l-16 8z" fill="#8A6B4A"/>
      <circle cx="38" cy="46" r="14" fill="#F2E7D2"/><circle cx="62" cy="46" r="14" fill="#F2E7D2"/>
      <circle cx="38" cy="46" r="6" fill="#2C2A26"/><circle cx="62" cy="46" r="6" fill="#2C2A26"/>
      <path d="M50 54 l-6 12 h12z" fill="#E08A2E"/><ellipse cx="50" cy="76" rx="16" ry="12" fill="#A88A66"/></svg>`,
  rav: () => `<svg viewBox="0 0 100 100" role="img" aria-label="Räv"><path d="M14 72 q-10 -20 8 -28 q-2 -18 10 -22 q-2 12 8 16" fill="#D97A2E"/>
      <ellipse cx="54" cy="64" rx="30" ry="20" fill="#E08A34"/>
      <path d="M78 60 L98 46 L94 70 L84 76 Z" fill="#E89A48"/>
      <circle cx="88" cy="57" r="2.6" fill="#2C2A26"/>
      <path d="M94 50 l6 4 l-6 4z" fill="#C0392B"/>
      <path d="M40 58 q10 14 22 14" stroke="#C98A4E" stroke-width="3" fill="none"/>
      <g stroke="#C98A4E" stroke-width="4" stroke-linecap="round"><line x1="42" y1="80" x2="40" y2="92"/><line x1="64" y1="80" x2="68" y2="92"/></g></svg>`
};

function artNyckel(k) { return ART[k] ? ART[k]() : ''; }

/* ---------- HUD ---------- */
function ritaHud() {
  $('#nivaKnapp').textContent = 'Nivå ' + S.niva;
  $('#stjarnText').textContent = S.stjarnor[S.niva - 1];
  const n = S.upp.length;
  let html = '';
  for (let k = 0; k < n; k++) {
    const cls = k < S.i ? 'gjord' : (k === S.i ? 'nu' : '');
    html += `<i class="${cls}"></i>`;
  }
  $('#prickar').innerHTML = html;
}

/* ---------- kedjan i scenen ---------- */
function ritaScen() {
  const u = S.upp[S.i];
  const puls = new Set(S.puls);
  let html = `<div class="led sol"><div class="kort">${artNyckel('sol')}</div><span class="namn">Sol</span></div>`;
  for (let k = 0; k < u.kedja.length; k++) {
    html += `<span class="pil" aria-hidden="true">→</span>`;
    const key = S.slot[k];
    const ratt = S.klar && key === u.kedja[k];
    if (key) {
      const cls = ['led', 'fylld', 'ruta-klick'];
      if (puls.has('slot:' + k)) cls.push('puls');
      if (ratt) cls.push('ratt');
      html += `<button class="${cls.join(' ')}" data-slot="${k}" type="button" aria-label="Ruta ${k + 1}: ${ORG[key]} – tryck för att ta bort">
        <div class="kort">${artNyckel(key)}</div><span class="namn">${ORG[key]}</span></button>`;
    } else {
      const cls = ['led', 'tom'];
      if (puls.has('slot:' + k)) cls.push('puls');
      html += `<div class="${cls.join(' ')}"><div class="kort"><span class="fraga">?</span></div><span class="namn">led ${k + 1}</span></div>`;
    }
  }
  $('#scen').innerHTML = html;
}

/* ---------- brickorna / talkorten ---------- */
function ritaBricka() {
  const u = S.upp[S.i];
  const anv = new Set(S.slot.filter(Boolean));
  const puls = new Set(S.puls);
  if (S.lage === 'energi') {
    const kort = N.energikort(u).slice();
    const rot = S.i % 3;
    const ord = kort.slice(rot).concat(kort.slice(0, rot));
    $('#bricka').innerHTML = ord.map((v) =>
      `<button class="bricka tal" data-tal="${v}" type="button" aria-label="${N.FMT(v)} energienheter"><span class="siffra">${N.FMT(v)}</span></button>`
    ).join('');
    return;
  }
  $('#bricka').innerHTML = u.ruta.map((key) => {
    const cls = ['bricka'];
    if (anv.has(key)) cls.push('anvand');
    if (puls.has(key)) cls.push('puls');
    return `<button class="${cls.join(' ')}" data-org="${key}" type="button" ${anv.has(key) ? 'disabled' : ''} aria-label="${ORG[key]}">${artNyckel(key)}<span class="namn">${ORG[key]}</span></button>`;
  }).join('');
}

function ritaAllt() { ritaHud(); ritaScen(); ritaBricka(); }

/* ---------- spel ---------- */
function startaNivå(n) {
  S.niva = n;
  S.upp = UPPGIFTER.filter((u) => u.niva === n);
  S.i = 0;
  S.stjarnor[n - 1] = 0;
  $('#startskarm').hidden = true;
  $('#hud').hidden = false;
  $('#spel').hidden = false;
  $('#ruta').hidden = true;
  window.skolappar?.event('level', n);
  window.skolappar?.event('round_start');
  tala(FRASER.niva[n - 1]);
  visaUppgift();
}

function visaUppgift() {
  const u = S.upp[S.i];
  S.lage = 'spel';
  S.fel = 0;
  S.klar = false;
  S.energisvarat = false;
  S.puls = [];
  S.slot = u.kedja.map(() => null);
  $('#fragText').textContent = FRASER.fraga[S.niva - 1];
  $('#energi').textContent = '';
  $('#svarText').textContent = '';
  $('#svarText').className = '';
  $('#kolla').hidden = false;
  $('#nasta').hidden = true;
  tala(FRASER.fraga[S.niva - 1]);
  ritaAllt();
  S.last = performance.now();
}

function valjBricka(key) {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  if (!u.ruta.includes(key) || S.slot.includes(key)) return;
  const tom = S.slot.indexOf(null);
  if (tom < 0) return;
  S.slot[tom] = key;
  S.puls = [];
  ritaAllt();
  S.last = performance.now();
}

function taBortSlot(k) {
  if (S.lage !== 'spel' || S.klar) return;
  if (!S.slot[k]) return;
  S.slot.splice(k, 1);          // ta bort och skjut ihop så det aldrig blir hål
  S.slot.push(null);
  S.puls = [];
  ritaAllt();
  S.last = performance.now();
}

/* vilken ruta som är fel först, och vilken bricka som hör dit */
function forstaFel() {
  const u = S.upp[S.i];
  for (let k = 0; k < u.kedja.length; k++) {
    if (S.slot[k] !== u.kedja[k]) return { k, key: u.kedja[k] };
  }
  return null;
}

function kolla() {
  if (S.lage !== 'spel' || S.klar) return;
  const u = S.upp[S.i];
  if (S.slot.includes(null)) {
    $('#svarText').textContent = FRASER.ofyllt;
    $('#svarText').className = 'fel';
    tala(FRASER.ofyllt);
    return;
  }
  const ratt = S.slot.every((k, idx) => k === u.kedja[idx]);
  if (ratt) {
    if (S.niva === 3) {
      /* gå vidare till energifrågan – stjärnan ges när svaret stämmer */
      S.lage = 'energi';
      S.klar = true;             // kedjan är låst
      $('#fragText').textContent = N.energifragaText(u);
      $('#energi').textContent = '';
      $('#kolla').hidden = true;
      $('#svarText').textContent = '';
      $('#svarText').className = '';
      tala(N.energifragaText(u));
      ritaScen(); ritaBricka();
      S.last = performance.now();
      return;
    }
    S.klar = true;
    if (S.fel === 0) S.stjarnor[S.niva - 1]++;
    $('#svarText').textContent = N.forklaringsText(u);
    $('#svarText').className = 'ratt';
    $('#energi').textContent = N.energiledText(u);
    tala(N.forklaringsText(u));
    $('#kolla').hidden = true;
    $('#nasta').hidden = false;
    ritaAllt();
  } else {
    S.fel++;
    let text;
    if (S.fel === 1) {
      text = FRASER.fel1;
    } else {
      text = FRASER.fel2;
      const f = forstaFel();
      S.puls = f ? [f.key, 'slot:' + f.k] : ['kolla'];
      window.skolappar?.event('hint');
    }
    $('#svarText').textContent = text;
    $('#svarText').className = 'fel';
    tala(text);
    ritaAllt();
  }
  S.last = performance.now();
}

function energiSvar(v) {
  if (S.lage !== 'energi' || S.energisvarat) return;
  const u = S.upp[S.i];
  const ratt = (u.energiStart || N.ENERGI_START) / 100;
  if (v === ratt) {
    S.energisvarat = true;
    if (S.fel === 0) S.stjarnor[S.niva - 1]++;
    $('#svarText').textContent = N.energirattText(u);
    $('#svarText').className = 'ratt';
    $('#energi').textContent = N.energiledText(u);
    tala(N.energirattText(u));
    $('#nasta').hidden = false;
    ritaHud(); ritaBricka();
  } else {
    S.fel++;
    const text = S.fel === 1 ? FRASER.energifel1 : FRASER.energifel2;
    $('#svarText').textContent = text;
    $('#svarText').className = 'fel';
    tala(text);
    window.skolappar?.event('hint');
  }
  S.last = performance.now();
}

function nästa() {
  $('#nasta').hidden = true;
  if (S.i + 1 < S.upp.length) { S.i++; visaUppgift(); return; }
  klarniva();
}

function klarniva() {
  const st = S.stjarnor[S.niva - 1];
  const sista = S.niva >= 3;
  const tot = S.stjarnor.reduce((a, b) => a + b, 0);
  window.skolappar?.event('round_done', Math.round(100 * st / S.upp.length));
  S.lage = 'ruta';
  $('#ruta').hidden = false;
  $('#rutaKotte').innerHTML = kotten(sista ? 'firar' : 'hejar');
  $('#rutaText').textContent = sista ? FRASER.klar : FRASER.klarniva;
  $('#rutaSiffra').textContent = sista
    ? 'Du klarade alla nivåer med ' + tot + ' stjärnor av ' + UPPGIFTER.length + '.'
    : 'Nivå ' + S.niva + ': ' + st + ' av ' + S.upp.length + ' stjärnor.';
  $('#rutaKnapp').textContent = sista ? '↻' : 'Nivå ' + (S.niva + 1);
  $('#rutaKnapp').onclick = () => {
    $('#ruta').hidden = true;
    if (sista) { S.stjarnor = [0, 0, 0]; startaNivå(1); }
    else startaNivå(S.niva + 1);
  };
  tala(sista ? FRASER.klar : FRASER.klarniva);
}

/* ---------- start ---------- */
function init() {
  $('#startkotte').innerHTML = kotten('glad');
  $('#spela').addEventListener('click', () => startaNivå(1));
  $('#kolla').addEventListener('click', kolla);
  $('#nasta').addEventListener('click', nästa);
  $('#nivaKnapp').addEventListener('click', () => startaNivå(S.niva % 3 + 1));
  $('#scen').addEventListener('click', (e) => {
    const b = e.target.closest('[data-slot]');
    if (b) taBortSlot(parseInt(b.dataset.slot, 10));
  });
  $('#bricka').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tal) energiSvar(parseInt(b.dataset.tal, 10));
    else if (b.dataset.org) valjBricka(b.dataset.org);
  });
  $('#ljud').addEventListener('click', () => {
    S.ljud = !S.ljud;
    $('#ljud').textContent = S.ljud ? '🔊' : '🔇';
    $('#ljud').setAttribute('aria-pressed', String(S.ljud));
    if (!S.ljud) { window.__rostStopp && window.__rostStopp(); window.skolappar?.event('sound_off'); }
  });
  /* tangentbord: siffror 1–9 väljer bricka, Backspace tar bort sista, Enter kollar */
  document.addEventListener('keydown', (e) => {
    if ($('#spel').hidden) return;
    if (e.key === 'Enter') { if (S.lage === 'spel') kolla(); e.preventDefault(); return; }
    if (e.key === 'Backspace') {
      const fyllda = S.slot.map((v, k) => v ? k : -1).filter((k) => k >= 0);
      if (fyllda.length) taBortSlot(fyllda[fyllda.length - 1]);
      e.preventDefault(); return;
    }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 9) {
      const u = S.upp[S.i];
      if (S.lage === 'energi') {
        const kort = N.energikort(u);
        const rot = S.i % 3;
        const ord = kort.slice(rot).concat(kort.slice(0, rot));
        if (ord[n - 1] != null) energiSvar(ord[n - 1]);
      } else if (u.ruta[n - 1]) {
        valjBricka(u.ruta[n - 1]);
      }
      e.preventDefault();
    }
  });
  /* Idle/vägledning: visa rätt bricka efter 9 s stillhet */
  setInterval(() => {
    if (document.hidden || S.klar) return;
    if (S.puls.length) return;
    if (performance.now() - S.last < 9000) return;
    if (S.lage === 'energi') return;
    const f = forstaFel();
    S.puls = f ? [f.key, 'slot:' + f.k] : ['kolla'];
    ritaAllt();
    window.skolappar?.event('hint');
    S.last = performance.now();
  }, 1000);
}

/* tyst startpunkt för spelkontroll */
window.__nv = { S, startaNivå, visaUppgift, kolla, nästa, valjBricka, taBortSlot, energiSvar, forstaFel, ritaAllt, UPPGIFTER, ORG };
document.addEventListener('DOMContentLoaded', init);
})();
