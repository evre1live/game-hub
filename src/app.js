/* Три комнаты — 3D-хаб онлайн-игр: три комнаты, такси у входа и набережная за углом.
   three.js r160. Всё процедурное: геометрия собирается в коде, текстуры рисуются на canvas. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

/* ============================== игры ============================== */
const GAMES = [
  {
    id: 'dikiy-zapad', num: '01', name: 'Дикий Запад', cls: 't-west', color: '#f0a64e', room: 'Салун',
    url: 'https://dikiy-zapad.onrender.com/', host: 'dikiy-zapad.onrender.com',
    meta: '4–7 игроков · скрытые роли',
    tagline: 'Маршал, бандиты и одиночка. Кто здесь за кого — решит последняя пуля.',
    text: 'Каждому достаётся тайная роль. Маршал с помощниками держат закон, бандиты охотятся на маршала, а одиночка играет сам за себя. Стреляйте, уворачивайтесь и никому за столом не верьте.',
    facts: [['Игроки', '4–7'], ['Боты', 'Можно добавить, если не хватает людей'], ['Роли', 'Маршал, помощники, бандиты, одиночка', true]],
    az: 0.1, pad: 0.34,
  },
  {
    id: 'gryaz', num: '02', name: 'ГРЯЗЬ', cls: 't-gryaz', color: '#ff2a44', room: 'Лаунж',
    url: 'https://gryaz.onrender.com/', host: 'gryaz.onrender.com',
    meta: '3–10 игроков · суперсилы с подвохом',
    tagline: 'Суперсилы — из колоды. Подвохи — у тебя на руках.',
    text: 'Судья по очереди тянет суперсилу, остальные кладут рубашкой вверх подвох из шести карт на руке: «Ты умеешь летать, но только задом наперёд». Судья читает вслух и отдаёт очко за самый смешной.',
    facts: [['Игроки', '3–10'], ['Колоды', 'Приличная и злая 18+'], ['Голосовой чат', 'Есть'], ['Партия', 'До 5, 7 или 10 очков']],
    az: -0.14, pad: 0.24,
  },
  {
    id: 'podzemlei', num: '03', name: 'Под Землёй', cls: 't-under', color: '#4fd39b', room: 'Подземелье',
    url: 'https://podzemlei.onrender.com/', host: 'podzemlei.onrender.com',
    meta: '2–6 игроков · монстры и клад',
    tagline: 'Выбивайте двери, побеждайте монстров, собирайте клад и подставляйте друзей.',
    text: 'Спускайтесь в подвалы и тоннели, качайте уровень и собирайте снаряжение. Кто первым дойдёт до 10-го уровня, тот и победил. Для короткого вечера есть быстрая партия до 5-го.',
    facts: [['Игроки', '2–6'], ['Боты', 'Займут пустые места'], ['Голосовой чат', 'Есть'], ['Партия', 'До 5, 10, 15 или 20 уровня']],
    az: 0.14, pad: 0.16,
  },
  {
    // не комната, а улица перед клубом: одиночная игра без сервера
    id: 'taksi', num: '04', name: 'ТАКСИ', cls: 't-taxi', color: '#35d0e8', room: 'У входа', side: true,
    url: 'https://taksi-palma.onrender.com/', host: 'taksi-palma.onrender.com',
    meta: '1 игрок · город, заказы, чаевые',
    kicker: 'У входа · стоянка такси', cta: 'Сесть за руль →',
    tagline: 'Пока друзья собираются, у входа ждёт жёлтое такси.',
    text: 'Закатный Пальма-Бэй с видом сверху. Берите заказы, подбирайте пассажиров и везите их через мост, к пирсу или в театр «Рио». За быструю и аккуратную поездку дают чаевые — на них покупаются новые машины и улучшения.',
    facts: [['Игроки', '1'], ['Управление', 'Клавиатура или стик на телефоне'], ['Гараж', 'Три машины, четыре улучшения'], ['Прогресс', 'Хранится в браузере']],
    note: 'Игре не нужен сервер, поэтому она открывается сразу. Прогресс хранится в этом браузере.',
    metaS: '1 игрок · заказы',
    az: 0.06, pad: 0.22,
  },
  {
    // тоже не комната: набережная за углом клуба — вторая одиночная игра без сервера; стоит слева от комнат
    id: 'palm-rush', num: '05', name: 'PALM RUSH', cls: 't-rush', color: '#ff5cab', room: 'За углом', side: true, left: true,
    url: 'https://palm-rush.onrender.com/', host: 'palm-rush.onrender.com',
    meta: '1 игрок · угоны, налёты, погони',
    kicker: 'За углом · набережная Неон-Бэй', cta: 'Угнать купе →',
    tagline: 'Неон-Бэй, 1986: розовое купе, закат и пять звёзд розыска\u00a0— прямо за углом клуба.',
    text: 'Город на трёх островах с видом сверху: мосты, порт, пляж и неон. Угоняйте машины, берите кассы от закусочной до банка и уходите от полиции, пока звёзды розыска не погасли. В сюжете семь дел\u00a0— от погони на рынке до прыжка через канал в порту.',
    facts: [['Игроки', '1'], ['Управление', 'Клавиатура и мышь или телефон'], ['Сюжет', 'Семь дел, розыск до пяти звёзд'], ['Прогресс', 'Хранится в браузере']],
    note: 'Игре не нужен сервер, поэтому она открывается сразу. Прогресс хранится в этом браузере.',
    metaS: '1 игрок · погони',
    az: -0.05, pad: 0.24,
  },
];
const N = GAMES.length;
const NR = GAMES.filter((g) => !g.side).length; // комнат в ряду; такси и набережная стоят отдельно, по бокам
const SIDES = GAMES.map((g, i) => (g.side ? i : -1)).filter((i) => i >= 0);
const FLOORS = NR + (SIDES.length ? 1 : 0); // «этажей» на узком экране: комнаты по одной, улицы — рядом на нижнем
const FLOOR = FLOORS > 3 ? 19.6 : 17.2; // шаг этажей: чем их больше, тем мельче комнаты, а подписи того же размера

/* ============================== окружение ============================== */
const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOW = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;
const $ = (id) => document.getElementById(id);
const body = document.body;
const TEST = !!window.__hubTest; // только для автотестов: эмулятор WebGL даёт мало кадров
const state = { focus: -1, hover: -1, tagHover: -1, gl: false, entering: false, woke: new Set() };

/* ============================== интерфейс ============================== */
const ui = { switch: $('switch'), tags: $('tags'), panel: $('panel'), pbody: $('p-body'), pfoot: $('p-foot'), count: $('p-count') };
const tagEls = [];
const swEls = [];
let tagW = []; // ширина подписей в пикселях, см. measureTags
function measureTags() { tagW = tagEls.map((t) => t.offsetWidth); }

GAMES.forEach((g, i) => {
  const sw = document.createElement('button');
  sw.className = 'sw';
  sw.type = 'button';
  sw.style.setProperty('--c', g.color);
  sw.setAttribute('aria-pressed', 'false');
  sw.innerHTML = `<b>${g.num}</b><span>${g.name}</span>`;
  sw.addEventListener('click', () => (state.focus === i ? showOverview() : focusRoom(i)));
  ui.switch.append(sw);
  swEls.push(sw);

  const tag = document.createElement('button');
  tag.className = g.side ? 'tag side' : 'tag';
  tag.type = 'button';
  tag.style.setProperty('--c', g.color);
  tag.innerHTML = `<span class="tag-num">${g.num} · ${g.room.toUpperCase()}</span><span class="tag-name ${g.cls}">${g.name}</span><span class="tag-meta">${g.meta}</span>${g.metaS ? `<span class="tag-meta tag-meta-s">${g.metaS}</span>` : ''}<span class="tag-cta">${g.cta || 'Войти в комнату →'}</span>`;
  tag.addEventListener('click', () => focusRoom(i));
  tag.addEventListener('pointerenter', () => { state.tagHover = i; });
  tag.addEventListener('pointerleave', () => { if (state.tagHover === i) state.tagHover = -1; });
  tag.addEventListener('focus', () => { state.tagHover = i; });
  tag.addEventListener('blur', () => { if (state.tagHover === i) state.tagHover = -1; });
  ui.tags.append(tag);
  tagEls.push(tag);
});

function renderPanel(i) {
  const g = GAMES[i];
  ui.count.textContent = `${g.num} / ${String(N).padStart(2, '0')}`;
  const facts = g.facts.map(([k, v, wide]) => `<div${wide ? ' class="wide"' : ''}><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  ui.pbody.innerHTML = `
    <div class="p-kicker">${g.kicker || `Комната ${g.num} · ${g.room}`}</div>
    <h2 class="p-title ${g.cls}" id="p-title">${g.name}</h2>
    <p class="p-tag">${g.tagline}</p>
    <p class="p-text">${g.text}</p>
    <dl class="p-facts">${facts}</dl>`;
  ui.pfoot.innerHTML = `
    <a class="p-play" id="p-play" href="${g.url}"${framed ? ' target="_blank" rel="noopener"' : ''}>
      <span><b>Играть</b><small>${g.host}</small></span><i aria-hidden="true">→</i>
    </a>
    <p class="p-note">${g.note || 'Игра работает на бесплатном сервере. Если в ней давно никого не было, первый вход займёт до минуты.'}</p>`;
  $('p-play').addEventListener('click', (e) => enterGame(e, i));
  ui.pbody.scrollTop = 0;
  requestAnimationFrame(() => ui.pbody.classList.toggle('scrolls', ui.pbody.scrollHeight > ui.pbody.clientHeight + 2));
}

function setHash(id) {
  try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch (e) { /* рамка может запретить */ }
}
function hashIndex() {
  const h = decodeURIComponent(location.hash.slice(1));
  return GAMES.findIndex((g) => g.id === h);
}

function focusRoom(i, instant = false) {
  if (i < 0 || i >= N || state.entering) return;
  const g = GAMES[i];
  const switching = state.focus >= 0 && state.focus !== i;
  if (state.focus === i && body.classList.contains('is-focus')) return;
  state.focus = i;
  document.documentElement.style.setProperty('--accent', g.color);
  body.classList.add('is-focus');
  swEls.forEach((s, k) => s.setAttribute('aria-pressed', String(k === i)));
  if (switching) {
    ui.panel.classList.add('swap');
    setTimeout(() => { renderPanel(state.focus); ui.panel.classList.remove('swap'); }, 190);
  } else {
    renderPanel(i);
  }
  setHash(g.id);
  wake(i);
  requestAnimationFrame(() => updateGoal(instant));
}

function showOverview() {
  if (state.entering) return;
  state.focus = -1;
  body.classList.remove('is-focus');
  document.documentElement.style.setProperty('--accent', '#efe9de');
  swEls.forEach((s) => s.setAttribute('aria-pressed', 'false'));
  setHash('');
  updateGoal();
}

/* сервер бесплатного тарифа засыпает — будим его заранее, пока человек читает описание */
function wake(i) {
  if (framed || state.woke.has(i) || GAMES[i].side) return; // у такси и PALM RUSH сервера нет — будить нечего
  state.woke.add(i);
  try { fetch(GAMES[i].url, { mode: 'no-cors', cache: 'no-store' }).catch(() => {}); } catch (e) { /* без сети */ }
}

function enterGame(e, i) {
  if (framed || !state.gl || reduceMotion) return; // обычный переход по ссылке
  e.preventDefault();
  state.entering = true;
  diveInto(i);
  body.classList.add('is-loading');
  setTimeout(() => { location.href = GAMES[i].url; }, 850);
}
addEventListener('pageshow', (e) => {
  if (e.persisted && state.entering) {
    state.entering = false;
    body.classList.remove('is-loading');
    updateGoal(true);
  }
});

$('p-back').addEventListener('click', showOverview);
$('p-prev').addEventListener('click', () => focusRoom((state.focus + N - 1) % N));
$('p-next').addEventListener('click', () => focusRoom((state.focus + 1) % N));
addEventListener('hashchange', () => {
  const i = hashIndex();
  if (i >= 0) focusRoom(i); else if (state.focus >= 0) showOverview();
});
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = e.target && e.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;
  if (e.key >= '1' && e.key <= String(N)) focusRoom(Number(e.key) - 1);
  else if (e.key === 'Escape') showOverview();
  else if (e.key === 'ArrowRight') focusRoom(state.focus < 0 ? 0 : (state.focus + 1) % N);
  else if (e.key === 'ArrowLeft') focusRoom(state.focus < 0 ? N - 1 : (state.focus + N - 1) % N);
});

/* ============================== утилиты ============================== */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20261028);
const R = (a, b) => a + (b - a) * rnd();
const pick = (arr) => arr[(rnd() * arr.length) | 0];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const flick = (t, s) => Math.sin(t * 7.1 + s) * 0.5 + Math.sin(t * 13.7 + s * 1.7) * 0.3 + Math.sin(t * 29.3 + s * 2.3) * 0.2;
const PI = Math.PI;

/* ============================== сцена: константы ============================== */
const W = 10, D = 10, H = 5.5, TW = 0.3; // комната 10×10 м, стены 5,5 м
const RW = W, RD = D;
const IX = -W / 2 + TW, IZ = -D / 2 + TW; // внутренние грани левой и задней стены
const BASE_AZ = PI / 4, BASE_EL = 0.6;

let renderer, scene, camera, composer, bloom, sun, ANISO = 4, PR = 1;
const rooms = [];
const TX = {};
const cur = { target: new THREE.Vector3(), dist: 80, az: BASE_AZ, el: BASE_EL };
const goal = { target: new THREE.Vector3(), dist: 80, az: BASE_AZ, el: BASE_EL };
const user = { az: 0, el: 0 };
const par = { x: 0, y: 0, tx: 0, ty: 0 };
let portrait = false;
let time = 0, introT0 = 0, introSlow = 0;

/* ============================== canvas-текстуры ============================== */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function T(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
function speck(g, x, y, w, h, n, col, a0 = 0.03, a1 = 0.12, s0 = 1, s1 = 3) {
  g.fillStyle = col;
  for (let k = 0; k < n; k++) {
    g.globalAlpha = R(a0, a1);
    const s = R(s0, s1);
    g.fillRect(x + rnd() * w, y + rnd() * h, s, s);
  }
  g.globalAlpha = 1;
}
function shade(hex, d) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => clamp(Math.round(v + d), 0, 255);
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
function wrapText(g, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', k = 0;
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y + k * lh); k++; line = w; } else line = t;
  }
  g.fillText(line, x, y + k * lh);
}
function fitFont(g, text, weight, family, size, maxW) {
  let s = size;
  do { g.font = `${weight} ${s}px ${family}`; s -= 2; } while (g.measureText(text).width > maxW && s > 8);
}

function texGlow() {
  const [c, g] = cv(128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.22, 'rgba(255,255,255,.55)');
  gr.addColorStop(0.55, 'rgba(255,255,255,.14)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return T(c);
}
function texFlame() {
  const [c, g] = cv(128, 256);
  const blob = (cy, ry, rx, stops) => {
    g.save(); g.translate(64, cy); g.scale(rx / ry, 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, ry);
    stops.forEach(([p, col]) => gr.addColorStop(p, col));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, ry, 0, PI * 2); g.fill(); g.restore();
  };
  blob(150, 110, 46, [[0, 'rgba(255,170,60,.85)'], [0.45, 'rgba(255,90,20,.45)'], [1, 'rgba(160,30,0,0)']]);
  blob(178, 70, 30, [[0, 'rgba(255,250,220,1)'], [0.5, 'rgba(255,200,90,.8)'], [1, 'rgba(255,120,30,0)']]);
  return T(c);
}
function texSmoke() {
  const [c, g] = cv(256, 256);
  for (let k = 0; k < 26; k++) {
    const x = R(60, 196), y = R(60, 196), r = R(30, 80);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(255,255,255,${R(0.08, 0.2)})`);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  }
  g.globalCompositeOperation = 'destination-in';
  const m = g.createRadialGradient(128, 128, 40, 128, 128, 128);
  m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = m; g.fillRect(0, 0, 256, 256);
  return T(c);
}
function texSpill() { // яркий край у порога (v=0), к дальнему краю гаснет, по бокам мягко
  const [c, g] = cv(128, 256);
  const v = g.createLinearGradient(0, 256, 0, 0);
  v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(0.5, 'rgba(255,255,255,.35)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = 'destination-in';
  const hgr = g.createLinearGradient(0, 0, 128, 0);
  hgr.addColorStop(0, 'rgba(0,0,0,0)'); hgr.addColorStop(0.2, 'rgba(0,0,0,1)'); hgr.addColorStop(0.8, 'rgba(0,0,0,1)'); hgr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hgr; g.fillRect(0, 0, 128, 256);
  return T(c);
}
function texFadeV() { // для конуса света: у лампы светло, к полу темно
  const [c, g] = cv(4, 256);
  const v = g.createLinearGradient(0, 0, 0, 256);
  v.addColorStop(0, '#fff'); v.addColorStop(0.6, '#555'); v.addColorStop(1, '#000');
  g.fillStyle = v; g.fillRect(0, 0, 4, 256);
  return T(c, false);
}

/* --- салун --- */
function texSaloonFloor() {
  const S = 1024, rows = 20, rh = S / rows;
  const [c, g] = cv(S, S), [hc, h] = cv(S, S);
  g.fillStyle = '#0d0805'; g.fillRect(0, 0, S, S);
  h.fillStyle = '#1a1a1a'; h.fillRect(0, 0, S, S);
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    let x = -R(0, 240);
    while (x < S) {
      const len = R(280, 560);
      g.fillStyle = `hsl(${R(20, 30)}, ${R(30, 46)}%, ${R(15, 26)}%)`;
      g.fillRect(x + 1.5, y + 1.5, len - 3, rh - 3);
      const hv = R(160, 205) | 0;
      h.fillStyle = `rgb(${hv},${hv},${hv})`; h.fillRect(x + 1.5, y + 1.5, len - 3, rh - 3);
      for (let k = 0; k < 18; k++) {
        const gy = y + R(4, rh - 4), amp = R(0.4, 2.4), ph = R(0, 6.28), fr = R(0.004, 0.018);
        g.strokeStyle = rnd() < 0.6 ? `rgba(20,10,4,${R(0.12, 0.3)})` : `rgba(255,205,150,${R(0.03, 0.08)})`;
        g.lineWidth = R(0.6, 1.8);
        g.beginPath(); g.moveTo(x + 2, gy);
        for (let xx = x + 2; xx <= x + len - 2; xx += 10) g.lineTo(xx, gy + Math.sin(xx * fr + ph) * amp);
        g.stroke();
      }
      if (rnd() < 0.28) {
        g.fillStyle = 'rgba(25,12,5,.55)';
        g.beginPath(); g.ellipse(x + R(40, len - 40), y + R(8, rh - 8), R(6, 14), R(3, 6), 0, 0, PI * 2); g.fill();
      }
      g.fillStyle = 'rgba(8,5,3,.85)';
      for (const nx of [x + 10, x + len - 10]) for (const ny of [y + rh * 0.3, y + rh * 0.7]) { g.beginPath(); g.arc(nx, ny, 2.2, 0, PI * 2); g.fill(); }
      g.fillStyle = 'rgba(5,3,2,.9)'; g.fillRect(x, y, 2, rh);
      h.fillStyle = '#202020'; h.fillRect(x, y, 3, rh);
      x += len;
    }
    g.fillStyle = 'rgba(5,3,2,.95)'; g.fillRect(0, y, S, 2);
  }
  const gr = g.createRadialGradient(S * 0.62, S * 0.62, S * 0.1, S * 0.5, S * 0.5, S * 0.78);
  gr.addColorStop(0, 'rgba(255,200,140,.06)'); gr.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  return { map: T(c), bump: T(hc, false) };
}
function texSaloonWall() {
  const Wp = 1024, Hp = 564, U = Hp / H, wain = 1.35 * U, y0 = Hp - wain;
  const [c, g] = cv(Wp, Hp);
  g.fillStyle = '#3a1c15'; g.fillRect(0, 0, Wp, Hp);
  for (let x = 0; x < Wp; x += 34) {
    g.fillStyle = 'rgba(92,52,30,.55)'; g.fillRect(x, 0, 13, y0);
    g.fillStyle = 'rgba(214,170,96,.16)'; g.fillRect(x + 16, 0, 1.5, y0);
  }
  g.fillStyle = 'rgba(214,170,96,.14)';
  for (let y = 18, row = 0; y < y0 - 10; y += 36, row++) {
    for (let x = 0; x < Wp; x += 34) {
      const ox = x + 25;
      g.beginPath(); g.moveTo(ox, y - 5); g.lineTo(ox + 4, y); g.lineTo(ox, y + 5); g.lineTo(ox - 4, y); g.closePath(); g.fill();
    }
  }
  for (let k = 0; k < 26; k++) {
    const x = R(0, Wp), y = R(0, y0), r = R(20, 90);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(10,4,2,${R(0.12, 0.3)})`); gr.addColorStop(1, 'rgba(10,4,2,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const top = g.createLinearGradient(0, 0, 0, y0);
  top.addColorStop(0, 'rgba(0,0,0,.55)'); top.addColorStop(0.35, 'rgba(0,0,0,0)'); top.addColorStop(1, 'rgba(0,0,0,.25)');
  g.fillStyle = top; g.fillRect(0, 0, Wp, y0);
  for (let x = 0; x < Wp; x += 42) {
    g.fillStyle = `hsl(${R(20, 28)}, ${R(32, 42)}%, ${R(12, 18)}%)`; g.fillRect(x + 1, y0, 40, wain);
    for (let k = 0; k < 6; k++) {
      g.strokeStyle = `rgba(15,8,3,${R(0.15, 0.35)})`; g.lineWidth = R(0.6, 1.4);
      const gx = x + R(4, 38);
      g.beginPath(); g.moveTo(gx, y0); g.bezierCurveTo(gx + R(-3, 3), y0 + wain * 0.3, gx + R(-3, 3), y0 + wain * 0.7, gx + R(-2, 2), Hp); g.stroke();
    }
    g.fillStyle = 'rgba(5,3,2,.9)'; g.fillRect(x, y0, 1.5, wain);
  }
  g.fillStyle = '#24130a'; g.fillRect(0, y0 - 9, Wp, 11);
  g.fillStyle = 'rgba(255,210,150,.12)'; g.fillRect(0, y0 - 9, Wp, 2);
  g.fillStyle = '#1a0d06'; g.fillRect(0, Hp - 12, Wp, 12);
  return T(c);
}
function texLouver() {
  const [c, g] = cv(256, 346);
  g.fillStyle = '#4e2c17'; g.fillRect(0, 0, 256, 346);
  g.fillStyle = '#24140a'; g.fillRect(22, 26, 212, 294);
  for (let y = 30; y < 314; y += 18) {
    const gr = g.createLinearGradient(0, y, 0, y + 15);
    gr.addColorStop(0, '#74472a'); gr.addColorStop(1, '#3a2213');
    g.fillStyle = gr; g.fillRect(26, y, 204, 13);
  }
  g.strokeStyle = 'rgba(255,214,160,.18)'; g.lineWidth = 3; g.strokeRect(3, 3, 250, 340);
  return T(c);
}
function texSaloonSign() {
  const [c, g] = cv(640, 172);
  g.fillStyle = '#3a2212'; g.fillRect(0, 0, 640, 172);
  for (let k = 0; k < 40; k++) {
    g.strokeStyle = `rgba(15,8,3,${R(0.15, 0.35)})`; g.lineWidth = R(0.6, 1.6);
    const y = R(0, 172); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(200, y + R(-4, 4), 420, y + R(-4, 4), 640, y + R(-3, 3)); g.stroke();
  }
  g.strokeStyle = '#1d1008'; g.lineWidth = 10; g.strokeRect(5, 5, 630, 162);
  g.strokeStyle = 'rgba(224,180,104,.5)'; g.lineWidth = 2; g.strokeRect(16, 16, 608, 140);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  fitFont(g, 'САЛУН', 800, 'Podkova, Georgia, serif', 112, 520);
  g.fillStyle = '#140a04'; g.fillText('САЛУН', 323, 95);
  const gr = g.createLinearGradient(0, 40, 0, 140);
  gr.addColorStop(0, '#f8e6b8'); gr.addColorStop(0.5, '#e0b468'); gr.addColorStop(1, '#a8772f');
  g.fillStyle = gr; g.fillText('САЛУН', 320, 90);
  return T(c);
}
function texWanted(reward, v) {
  const [c, g] = cv(420, 560);
  g.fillStyle = v ? '#d2b98a' : '#dcc697'; g.fillRect(0, 0, 420, 560);
  speck(g, 0, 0, 420, 560, 2600, '#6b4a22', 0.03, 0.12, 1, 4);
  for (let k = 0; k < 9; k++) {
    const x = R(0, 420), y = R(0, 560), r = R(30, 110);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(120,80,30,${R(0.08, 0.2)})`); gr.addColorStop(1, 'rgba(120,80,30,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 420, 560);
  }
  const e = g.createRadialGradient(210, 280, 170, 210, 280, 370);
  e.addColorStop(0, 'rgba(60,30,10,0)'); e.addColorStop(1, 'rgba(60,30,10,.8)');
  g.fillStyle = e; g.fillRect(0, 0, 420, 560);
  const ink = '#2b1a0c';
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  fitFont(g, 'РАЗЫСКИВАЕТСЯ', 800, 'Podkova, Georgia, serif', 52, 360);
  g.fillText('РАЗЫСКИВАЕТСЯ', 210, 74);
  g.fillRect(40, 92, 340, 3);
  g.fillStyle = 'rgba(150,110,60,.35)'; g.fillRect(72, 112, 276, 242);
  g.strokeStyle = ink; g.lineWidth = 4; g.strokeRect(72, 112, 276, 242);
  g.save(); g.beginPath(); g.rect(74, 114, 272, 238); g.clip();
  g.fillStyle = ink;
  g.beginPath(); g.moveTo(96, 360); g.bezierCurveTo(110, 300, 160, 296, 186, 292); g.lineTo(234, 292); g.bezierCurveTo(262, 296, 312, 300, 326, 360); g.closePath(); g.fill();
  g.beginPath(); g.ellipse(210, 246, 46, 56, 0, 0, PI * 2); g.fill();
  g.beginPath(); g.ellipse(210, 200, v ? 104 : 96, 15, 0, 0, PI * 2); g.fill();
  g.beginPath(); g.moveTo(160, 200); g.bezierCurveTo(158, 150, 176, 140, 196, 146); g.lineTo(210, 156); g.lineTo(224, 146); g.bezierCurveTo(244, 140, 262, 150, 260, 200); g.closePath(); g.fill();
  if (v) { g.fillStyle = '#7a2a1c'; g.beginPath(); g.moveTo(166, 252); g.lineTo(254, 252); g.lineTo(210, 300); g.closePath(); g.fill(); }
  g.restore();
  g.fillStyle = ink;
  fitFont(g, 'ЖИВЫМ ИЛИ МЁРТВЫМ', 700, 'Podkova, Georgia, serif', 26, 320);
  g.fillText('ЖИВЫМ ИЛИ МЁРТВЫМ', 210, 392);
  g.font = '800 32px Podkova, Georgia, serif'; g.fillText('НАГРАДА', 210, 440);
  fitFont(g, reward, 800, 'Podkova, Georgia, serif', 86, 330);
  g.fillText(reward, 210, 524);
  return T(c);
}
function texSunset() {
  const [c, g] = cv(512, 512);
  const hz = 330;
  const sky = g.createLinearGradient(0, 0, 0, hz);
  sky.addColorStop(0, '#2b1745'); sky.addColorStop(0.45, '#a53a4a'); sky.addColorStop(0.8, '#ff8a3c'); sky.addColorStop(1, '#ffd27a');
  g.fillStyle = sky; g.fillRect(0, 0, 512, hz);
  const sg = g.createRadialGradient(300, hz - 12, 0, 300, hz - 12, 130);
  sg.addColorStop(0, 'rgba(255,250,225,1)'); sg.addColorStop(0.2, 'rgba(255,238,185,1)'); sg.addColorStop(0.24, 'rgba(255,200,120,.65)'); sg.addColorStop(1, 'rgba(255,140,60,0)');
  g.fillStyle = sg; g.fillRect(0, 0, 512, hz);
  g.fillStyle = '#6a2a34';
  g.beginPath(); g.moveTo(0, hz); g.lineTo(0, hz - 36); g.lineTo(50, hz - 40); g.lineTo(70, hz - 92); g.lineTo(168, hz - 96); g.lineTo(186, hz - 46); g.lineTo(236, hz - 34);
  g.lineTo(380, hz - 30); g.lineTo(396, hz - 70); g.lineTo(470, hz - 74); g.lineTo(486, hz - 32); g.lineTo(512, hz - 30); g.lineTo(512, hz); g.closePath(); g.fill();
  const gg = g.createLinearGradient(0, hz, 0, 512);
  gg.addColorStop(0, '#b0603a'); gg.addColorStop(1, '#4a2216');
  g.fillStyle = gg; g.fillRect(0, hz, 512, 512 - hz);
  g.fillStyle = '#2a1018';
  const cx = 110, cb = hz + 40;
  g.fillRect(cx - 7, cb - 92, 14, 92);
  g.fillRect(cx - 32, cb - 70, 10, 34); g.fillRect(cx - 32, cb - 44, 30, 9);
  g.fillRect(cx + 22, cb - 80, 10, 36); g.fillRect(cx + 4, cb - 52, 28, 9);
  return T(c);
}
function texPlayCard(rank, suit) {
  const [c, g] = cv(128, 180);
  rr(g, 2, 2, 124, 176, 10); g.fillStyle = '#efe6d2'; g.fill();
  const red = suit === '♥' || suit === '♦';
  g.fillStyle = red ? '#a8231c' : '#1d1a16';
  g.textAlign = 'left'; g.font = '700 34px Georgia, serif'; g.fillText(rank, 12, 40);
  g.font = '30px Georgia, serif'; g.fillText(suit, 12, 72);
  g.textAlign = 'center'; g.font = '80px Georgia, serif'; g.fillText(suit, 66, 138);
  return T(c);
}
function texCardBack(bg, fg) {
  const [c, g] = cv(128, 180);
  rr(g, 2, 2, 124, 176, 10); g.fillStyle = bg; g.fill();
  g.strokeStyle = fg; g.lineWidth = 3; rr(g, 12, 12, 104, 156, 6); g.stroke();
  g.lineWidth = 1.2; g.globalAlpha = 0.55;
  for (let k = -180; k < 180; k += 14) { g.beginPath(); g.moveTo(14 + k, 14); g.lineTo(14 + k + 152, 166); g.stroke(); g.beginPath(); g.moveTo(114 - k, 14); g.lineTo(114 - k - 152, 166); g.stroke(); }
  g.globalAlpha = 1;
  return T(c);
}
function texPianoKeys() {
  const [c, g] = cv(512, 64);
  g.fillStyle = '#ece4d2'; g.fillRect(0, 0, 512, 64);
  const n = 28, kw = 512 / n;
  g.fillStyle = '#5a5244';
  for (let k = 1; k < n; k++) g.fillRect(k * kw - 0.7, 0, 1.4, 64);
  g.fillStyle = '#141210';
  for (let k = 0; k < n - 1; k++) { const m = k % 7; if (m === 2 || m === 6) continue; g.fillRect((k + 1) * kw - kw * 0.3, 0, kw * 0.6, 38); }
  return T(c);
}

/* --- лаунж ГРЯЗЬ --- */
function texLoungeFloor() {
  const S = 1024, n = 8, ts = S / n;
  const [c, g] = cv(S, S);
  g.fillStyle = '#08080a'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = R(18, 26) | 0;
    g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(i * ts + 2, j * ts + 2, ts - 4, ts - 4);
  }
  g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1;
  for (let k = 0; k < 60; k++) { const x = R(0, S), y = R(0, S), a = R(0, PI); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * R(10, 50), y + Math.sin(a) * R(10, 50)); g.stroke(); }
  return T(c);
}
function texLoungeWall() {
  const [c, g] = cv(1024, 564);
  for (let x = 0; x < 1024; x += 24) {
    const gr = g.createLinearGradient(x, 0, x + 24, 0);
    gr.addColorStop(0, '#0c0c0f'); gr.addColorStop(0.45, '#2a2a31'); gr.addColorStop(0.55, '#25252b'); gr.addColorStop(1, '#09090b');
    g.fillStyle = gr; g.fillRect(x, 0, 24, 564);
  }
  const v = g.createLinearGradient(0, 0, 0, 564);
  v.addColorStop(0, 'rgba(0,0,0,.55)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
  g.fillStyle = v; g.fillRect(0, 0, 1024, 564);
  g.fillStyle = '#050506'; g.fillRect(0, 546, 1024, 18);
  return T(c);
}
function texSign() {
  const Wc = 2048, Hc = 640;
  const [c, g] = cv(Wc, Hc);
  const word = [...'ГРЯЗЬ'];
  const fam = 'Unbounded, "Golos Text", sans-serif';
  let fs = 330, sp = 12;
  g.font = `800 ${fs}px ${fam}`;
  let ws = word.map((ch) => g.measureText(ch).width);
  let total = ws.reduce((a, b) => a + b, 0) + sp * (word.length - 1);
  if (total > Wc - 160) {
    fs = Math.floor(fs * (Wc - 160) / total); g.font = `800 ${fs}px ${fam}`;
    ws = word.map((ch) => g.measureText(ch).width); total = ws.reduce((a, b) => a + b, 0) + sp * (word.length - 1);
  }
  const base = Hc * 0.6;
  const grad = g.createLinearGradient(0, base - fs * 0.75, 0, base);
  grad.addColorStop(0, '#ff6074'); grad.addColorStop(1, '#d40f2d');
  g.fillStyle = grad; g.textBaseline = 'alphabetic';
  const seeds = [];
  let x = (Wc - total) / 2;
  word.forEach((ch, k) => {
    g.fillText(ch, x, base);
    const nd = k % 2 === 0 ? 2 : 1;
    for (let d = 0; d < nd; d++) {
      const dx = x + ws[k] * R(0.18, 0.82), dw = R(16, 28), dl = R(40, 150);
      g.fillRect(dx - dw / 2, base - 8, dw, dl);
      g.beginPath(); g.arc(dx, base - 8 + dl, dw / 2, 0, PI * 2); g.fill();
    }
    for (let s = 0; s < 3; s++) seeds.push(x + ws[k] * R(0.15, 0.85));
    x += ws[k] + sp;
  });
  return { tex: T(c), seeds: seeds.map((sx) => sx / Wc), base: base / Hc };
}
function texMark() {
  const [c, g] = cv(512, 512);
  g.fillStyle = '#0c0c0e'; g.fillRect(0, 0, 512, 512);
  const gl = g.createRadialGradient(256, 256, 40, 256, 256, 300);
  gl.addColorStop(0, 'rgba(200,16,46,.22)'); gl.addColorStop(1, 'rgba(200,16,46,0)');
  g.fillStyle = gl; g.fillRect(0, 0, 512, 512);
  g.save(); g.translate(58, 22); g.scale(7, 7);
  g.save(); g.translate(21, 36); g.rotate(-14 * PI / 180); g.translate(-21, -36);
  g.fillStyle = '#C8102E'; rr(g, 6, 15, 30, 42, 5); g.fill(); g.restore();
  g.save(); rr(g, 24, 7, 31, 43, 5); g.clip();
  g.fillStyle = '#F5F0E6'; g.fillRect(20, 0, 40, 60);
  g.fillStyle = '#C8102E';
  g.beginPath(); g.moveTo(20, 36); g.quadraticCurveTo(26, 32, 32, 36); g.quadraticCurveTo(38, 40, 44, 36); g.quadraticCurveTo(50, 32, 56, 36); g.lineTo(60, 60); g.lineTo(20, 60); g.closePath(); g.fill();
  g.restore();
  g.fillStyle = '#C8102E';
  g.beginPath(); g.moveTo(31, 49); g.quadraticCurveTo(34, 49, 34, 52); g.lineTo(34, 57); g.bezierCurveTo(34, 61, 40, 61, 40, 57); g.lineTo(40, 52); g.quadraticCurveTo(40, 49, 43, 49); g.closePath(); g.fill();
  g.beginPath(); g.arc(37, 63.5, 1.9, 0, PI * 2); g.fill();
  g.restore();
  g.strokeStyle = '#2a2a30'; g.lineWidth = 12; g.strokeRect(6, 6, 500, 500);
  return T(c);
}
function texNeon18() {
  const [c, g] = cv(512, 256);
  g.font = '800 168px Unbounded, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = '#ff4f7e'; g.lineWidth = 16; g.strokeText('18+', 256, 134);
  g.strokeStyle = '#ffe3ec'; g.lineWidth = 5; g.strokeText('18+', 256, 134);
  return T(c);
}
function texQuestion(text) {
  const [c, g] = cv(360, 504);
  rr(g, 0, 0, 360, 504, 26); g.fillStyle = '#c8102e'; g.fill();
  g.fillStyle = '#fff'; g.font = '600 34px Unbounded, "Golos Text", sans-serif'; g.textBaseline = 'top';
  wrapText(g, text, 30, 34, 300, 46);
  g.font = '800 22px Unbounded, sans-serif'; g.fillStyle = 'rgba(255,225,230,.85)'; g.fillText('ГРЯЗЬ', 30, 450);
  return T(c);
}
function texAnswer(text) {
  const [c, g] = cv(360, 504);
  rr(g, 0, 0, 360, 504, 26); g.fillStyle = '#f5f0e6'; g.fill();
  g.fillStyle = '#141414'; g.font = '700 38px "Golos Text", sans-serif'; g.textBaseline = 'top';
  wrapText(g, text, 30, 34, 300, 46);
  g.font = '800 22px Unbounded, sans-serif'; g.fillStyle = '#c8102e'; g.fillText('ГРЯЗЬ', 30, 450);
  return T(c);
}
function texCreamBack() {
  const [c, g] = cv(360, 504);
  rr(g, 0, 0, 360, 504, 26); g.fillStyle = '#efe8da'; g.fill();
  g.strokeStyle = 'rgba(200,16,46,.5)'; g.lineWidth = 4; rr(g, 22, 22, 316, 460, 16); g.stroke();
  g.fillStyle = '#c8102e'; g.font = '800 54px Unbounded, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('ГРЯЗЬ', 180, 252);
  return T(c);
}

/* --- подземелье --- */
function stoneTex(Wp, Hp, o) {
  const [c, g] = cv(Wp, Hp), [hc, h] = cv(Wp, Hp);
  g.fillStyle = o.mortar; g.fillRect(0, 0, Wp, Hp);
  h.fillStyle = '#1e1e1e'; h.fillRect(0, 0, Wp, Hp);
  let y = 0;
  while (y < Hp) {
    const rh = R(o.rh[0], o.rh[1]);
    let x = -R(0, o.len[1]);
    while (x < Wp) {
      const len = R(o.len[0], o.len[1]);
      const m = o.gap, j = o.jit;
      const x0 = x + m + R(0, 2), y0 = y + m + R(0, 2), x1 = x + len - m - R(0, 2), y1 = y + rh - m - R(0, 2);
      const pts = [
        [x0 + R(0, j), y0 + R(0, j)], [(x0 + x1) / 2 + R(-j, j), y0 + R(-j * 0.5, j * 0.5)], [x1 - R(0, j), y0 + R(0, j)],
        [x1 + R(-j * 0.5, j * 0.5), (y0 + y1) / 2], [x1 - R(0, j), y1 - R(0, j)], [(x0 + x1) / 2 + R(-j, j), y1 + R(-j * 0.5, j * 0.5)],
        [x0 + R(0, j), y1 - R(0, j)], [x0 + R(-j * 0.5, j * 0.5), (y0 + y1) / 2],
      ];
      const path = (ctx) => { ctx.beginPath(); pts.forEach(([px, py], k) => (k ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); };
      g.fillStyle = shade(pick(o.palette), R(-10, 10)); path(g); g.fill();
      const gr = g.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(255,255,255,.08)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
      g.fillStyle = gr; path(g); g.fill();
      g.save(); path(g); g.clip();
      speck(g, x0, y0, x1 - x0, y1 - y0, ((x1 - x0) * (y1 - y0) / 26) | 0, rnd() < 0.5 ? '#000' : '#fff', 0.04, 0.13, 1, 3);
      g.restore();
      if (rnd() < 0.2) {
        g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 1.3; g.beginPath();
        let cx = R(x0, x1), cy = R(y0, y1); g.moveTo(cx, cy);
        for (let s = 0; s < 4; s++) { cx += R(-14, 14); cy += R(-10, 10); g.lineTo(cx, cy); }
        g.stroke();
      }
      const hv = R(150, 215) | 0; h.fillStyle = `rgb(${hv},${hv},${hv})`; path(h); h.fill();
      h.save(); path(h); h.clip(); speck(h, x0, y0, x1 - x0, y1 - y0, ((x1 - x0) * (y1 - y0) / 40) | 0, '#000', 0.05, 0.2, 1, 4); h.restore();
      x += len;
    }
    y += rh;
  }
  for (let k = 0; k < o.moss; k++) {
    const x = R(0, Wp), y = o.mossBottom ? Hp - Math.abs(R(-1, 1)) * R(0, Hp * 0.45) : R(0, Hp), r = R(8, 40);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(70,110,58,${R(0.15, 0.35)})`); gr.addColorStop(1, 'rgba(70,110,58,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  if (o.streaks) {
    for (let k = 0; k < o.streaks; k++) {
      const x = R(0, Wp), w = R(6, 22), len = R(Hp * 0.2, Hp * 0.7);
      const gr = g.createLinearGradient(0, 0, 0, len);
      gr.addColorStop(0, 'rgba(0,0,0,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x, 0, w, len);
    }
    const v = g.createLinearGradient(0, 0, 0, Hp);
    v.addColorStop(0, 'rgba(0,0,0,.35)'); v.addColorStop(0.4, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)');
    g.fillStyle = v; g.fillRect(0, 0, Wp, Hp);
  }
  return { map: T(c), bump: T(hc, false) };
}
function texDoorPlanks() {
  const [c, g] = cv(256, 350);
  const n = 5, pw = 256 / n;
  for (let k = 0; k < n; k++) {
    g.fillStyle = `hsl(${R(22, 28)}, ${R(28, 36)}%, ${R(13, 19)}%)`; g.fillRect(k * pw, 0, pw, 350);
    for (let s = 0; s < 9; s++) {
      g.strokeStyle = `rgba(10,5,2,${R(0.2, 0.4)})`; g.lineWidth = R(0.6, 1.5);
      const gx = k * pw + R(3, pw - 3);
      g.beginPath(); g.moveTo(gx, 0); g.bezierCurveTo(gx + R(-4, 4), 120, gx + R(-4, 4), 230, gx + R(-3, 3), 350); g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,.8)'; g.fillRect(k * pw, 0, 2, 350);
  }
  for (const by of [70, 262]) {
    g.fillStyle = '#26282a'; g.fillRect(0, by, 256, 22);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, by, 256, 3);
    g.fillStyle = '#4a4c4e';
    for (let x = 14; x < 256; x += 34) { g.beginPath(); g.arc(x, by + 11, 4.5, 0, PI * 2); g.fill(); }
  }
  return T(c);
}
function texDungeonBack() {
  const [c, g] = cv(128, 180);
  rr(g, 2, 2, 124, 176, 10); g.fillStyle = '#2a211c'; g.fill();
  g.strokeStyle = '#c9a256'; g.lineWidth = 3; rr(g, 10, 10, 108, 160, 6); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.arc(64, 90, 30, 0, PI * 2); g.stroke();
  g.beginPath(); g.moveTo(64, 62); g.lineTo(90, 106); g.lineTo(38, 106); g.closePath(); g.stroke();
  return T(c);
}
function texDungeonFace(k) {
  const [c, g] = cv(128, 180);
  rr(g, 2, 2, 124, 176, 10); g.fillStyle = '#d8c7a2'; g.fill();
  g.strokeStyle = '#5a3d20'; g.lineWidth = 3; rr(g, 9, 9, 110, 162, 6); g.stroke();
  g.fillStyle = '#3a2516';
  if (k === 0) { g.beginPath(); g.ellipse(64, 86, 34, 40, 0, 0, PI * 2); g.fill(); g.fillStyle = '#d44'; g.fillRect(48, 78, 8, 6); g.fillRect(72, 78, 8, 6); }
  else if (k === 1) { g.fillRect(60, 40, 8, 96); g.fillRect(42, 118, 44, 8); g.beginPath(); g.moveTo(60, 40); g.lineTo(64, 30); g.lineTo(68, 40); g.fill(); }
  else { g.beginPath(); g.moveTo(64, 44); g.lineTo(100, 122); g.lineTo(28, 122); g.closePath(); g.fill(); }
  g.font = '700 16px Georgia, serif'; g.textAlign = 'center'; g.fillText(['МОНСТР', 'ОРУЖИЕ', 'ПРОКЛЯТИЕ'][k], 64, 160);
  return T(c);
}

/* ============================== сборка сцены ============================== */
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
function glow(room, hex, s, params = {}, hover = false) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, ...params });
  m.userData = { c: new THREE.Color(hex), s, f: 1, hover };
  m.color.copy(m.userData.c).multiplyScalar(s);
  room.glows.push(m);
  return m;
}
function addLight(room, L, base) {
  L.intensity = base;
  L.userData.base = base;
  L.userData.f = 1;
  room.lights.push(L);
  return L;
}
function fx(room, m, base, hover = false) { m.userData.base = base; m.userData.f = 1; m.userData.hover = hover; room.fx.push(m); return m; }
function mk(parent, geo, mat, x = 0, y = 0, z = 0, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
  if (o.s !== undefined) { if (typeof o.s === 'number') m.scale.setScalar(o.s); else m.scale.set(o.s[0], o.s[1], o.s[2]); }
  m.castShadow = o.cast !== false;
  m.receiveShadow = o.recv !== false;
  parent.add(m);
  return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, s = 20, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
const rbox = (w, h, d, r = 0.05, s = 3) => new RoundedBoxGeometry(w, h, d, s, r);
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const sph = (r, ws = 16, hs = 12) => new THREE.SphereGeometry(r, ws, hs);
const FLAT = [-PI / 2, 0, 0];
function group(parent, x = 0, y = 0, z = 0, ry = 0) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; }
function rectShape(w, h) { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(w, h); s.lineTo(0, h); s.closePath(); return s; }
function sprite(room, parent, map, color, opacity, scale, x, y, z, hover = false) {
  const m = new THREE.SpriteMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
  fx(room, m, opacity, hover);
  const s = new THREE.Sprite(m);
  s.position.set(x, y, z);
  if (typeof scale === 'number') s.scale.setScalar(scale); else s.scale.set(scale[0], scale[1], 1);
  parent.add(s);
  return s;
}
function particles(room, parent, n, color, size, init, opacity = 1) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), data = [];
  for (let k = 0; k < n; k++) data.push(init({}, k, true));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({ map: TX.glow, color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true, sizeAttenuation: true });
  fx(room, m, opacity);
  const pts = new THREE.Points(geo, m);
  pts.frustumCulled = false;
  parent.add(pts);
  return { pts, pos, col, data, geo, write() {
    for (let k = 0; k < n; k++) { const d = data[k]; pos[k * 3] = d.x; pos[k * 3 + 1] = d.y; pos[k * 3 + 2] = d.z; col[k * 3] = col[k * 3 + 1] = col[k * 3 + 2] = d.b; }
    geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  } };
}

function makeRoom(i, floorMat, W = RW, D = RD) {
  const g = GAMES[i];
  const grp = new THREE.Group();
  scene.add(grp);
  const root = new THREE.Group();
  grp.add(root);
  const room = {
    i, g, group: grp, root, lights: [], glows: [], fx: [], tick: [], hover: 0, power: 1, lift: 0,
    box: new THREE.Box3(new THREE.Vector3(-W / 2 - 0.35, -0.95, -D / 2 - 0.35), new THREE.Vector3(W / 2 + 0.35, H + 0.6, D / 2 + 0.35)),
    anchor: new THREE.Vector3(W / 2 + 0.25, -0.95, D / 2 + 0.25),
  };
  mk(root, box(W + 0.5, 0.9, D + 0.5), std(0x0e0f13, { roughness: 0.6, metalness: 0.3 }), 0, -0.45, 0);
  const neon = glow(room, g.color, 3.4, {}, true);
  const nt = 0.06, o = { cast: false, recv: false };
  mk(root, box(W + 0.5 + nt, nt, nt), neon, 0, -0.03, D / 2 + 0.25, o);
  mk(root, box(W + 0.5 + nt, nt, nt), neon, 0, -0.03, -D / 2 - 0.25, o);
  mk(root, box(nt, nt, D + 0.5 + nt), neon, W / 2 + 0.25, -0.03, 0, o);
  mk(root, box(nt, nt, D + 0.5 + nt), neon, -W / 2 - 0.25, -0.03, 0, o);
  const neon2 = glow(room, g.color, 1.4, {}, true);
  mk(root, box(W + 0.5 + nt, nt, nt), neon2, 0, -0.87, D / 2 + 0.25, o);
  mk(root, box(nt, nt, D + 0.5 + nt), neon2, W / 2 + 0.25, -0.87, 0, o);
  mk(root, box(nt, 0.84, nt), neon2, W / 2 + 0.25, -0.45, D / 2 + 0.25, o);
  const padMat = fx(room, new THREE.MeshBasicMaterial({ map: TX.glow, color: new THREE.Color(g.color), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }), g.pad, true);
  mk(grp, plane(W + 11, D + 11), padMat, 0, -0.89, 0, { r: FLAT, cast: false, recv: false });
  mk(root, plane(W, D), floorMat, 0, 0.002, 0, { r: FLAT, cast: false });
  rooms.push(room);
  return room;
}
function buildWalls(room, { face, side, cap, backShape, leftShape, capH = 0.12 }) {
  const ex = (s) => new THREE.ExtrudeGeometry(s, { depth: TW, bevelEnabled: false, curveSegments: 32 });
  mk(room.root, ex(backShape || rectShape(W, H)), [face, side], -W / 2, 0, -D / 2);
  mk(room.root, ex(leftShape || rectShape(D - TW, H)), [face, side], -W / 2, 0, D / 2, { r: [0, PI / 2, 0] });
  mk(room.root, box(W + 0.04, capH, TW + 0.06), cap, 0, H + capH / 2, -D / 2 + TW / 2);
  mk(room.root, box(TW + 0.06, capH, D - TW + 0.02), cap, -W / 2 + TW / 2, H + capH / 2, TW / 2 + 0.01);
}

/* ---------- комната 1: салун ---------- */
function buildSaloon(i) {
  const ft = texSaloonFloor();
  const room = makeRoom(i, std(0xffffff, { map: ft.map, bumpMap: ft.bump, bumpScale: 0.8, roughness: 0.74 }));
  const Rt = room.root;
  const wallTx = texSaloonWall(); wallTx.repeat.set(1 / W, 1 / H);
  const wood = std(0x3a2010, { roughness: 0.7 });
  const woodDark = std(0x24120a, { roughness: 0.6 });
  const woodPol = std(0x3b1a0c, { roughness: 0.32 });
  const brass = std(0xc9a45c, { metalness: 1, roughness: 0.32 });
  const door = { x0: 1.6, x1: 3.6, h: 3.3 };
  const dcx = (door.x0 + door.x1) / 2;
  const back = new THREE.Shape();
  back.moveTo(0, 0); back.lineTo(door.x0 + W / 2, 0); back.lineTo(door.x0 + W / 2, door.h); back.lineTo(door.x1 + W / 2, door.h); back.lineTo(door.x1 + W / 2, 0);
  back.lineTo(W, 0); back.lineTo(W, H); back.lineTo(0, H); back.closePath();
  buildWalls(room, { face: std(0xffffff, { map: wallTx, roughness: 0.88 }), side: woodDark, cap: woodDark, backShape: back });

  // балки потолка и угловой столб
  for (const bx of [1.2, -3.5]) mk(Rt, box(0.32, 0.34, D - TW), woodDark, bx, H - 0.2, TW / 2);
  mk(Rt, box(0.26, H, 0.26), woodDark, IX + 0.13, H / 2, IZ + 0.13);
  mk(Rt, box(W - TW, 0.16, 0.05), woodDark, TW / 2, 0.08, IZ + 0.025);
  mk(Rt, box(0.05, 0.16, D - TW), woodDark, IX + 0.025, 0.08, TW / 2);

  // дверной проём, закат снаружи, полоса света на полу
  const sunsetMat = glow(room, 0xffffff, 1.55, { map: texSunset() });
  mk(Rt, plane(door.x1 - door.x0 + 0.3, door.h + 0.2), sunsetMat, dcx, (door.h + 0.2) / 2, -D / 2 - 0.04, { cast: false, recv: false });
  mk(Rt, box(0.16, door.h + 0.18, 0.42), wood, door.x0 - 0.08, (door.h + 0.18) / 2, IZ + 0.05);
  mk(Rt, box(0.16, door.h + 0.18, 0.42), wood, door.x1 + 0.08, (door.h + 0.18) / 2, IZ + 0.05);
  mk(Rt, box(door.x1 - door.x0 + 0.48, 0.2, 0.44), wood, dcx, door.h + 0.1, IZ + 0.05);
  const spill = new THREE.BufferGeometry();
  spill.setAttribute('position', new THREE.Float32BufferAttribute([door.x0, 0.01, IZ, door.x1, 0.01, IZ, door.x1 + 1.9, 0.01, IZ + 4.4, door.x0 + 0.7, 0.01, IZ + 4.4], 3));
  spill.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  spill.setIndex([0, 2, 1, 0, 3, 2]);
  const spillMat = fx(room, new THREE.MeshBasicMaterial({ map: TX.spill, color: 0xff9a52, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false }), 0.42);
  mk(Rt, spill, spillMat, 0, 0, 0, { cast: false, recv: false });
  const doorLight = addLight(room, new THREE.PointLight(0xff8a3a, 18, 0, 2), 18);
  doorLight.position.set(dcx, 1.5, IZ + 0.6); Rt.add(doorLight);

  // распашные двери
  const leafGeo = box(0.96, 1.28, 0.05);
  const leafMat = std(0xffffff, { map: texLouver(), roughness: 0.7 });
  const hingeL = group(Rt, door.x0 + 0.02, 1.42, IZ + 0.06);
  const hingeR = group(Rt, door.x1 - 0.02, 1.42, IZ + 0.06);
  mk(hingeL, leafGeo, leafMat, 0.49, 0, 0);
  mk(hingeR, leafGeo, leafMat, -0.49, 0, 0);

  // вывеска и плакаты
  const signMat = std(0xffffff, { map: texSaloonSign(), roughness: 0.7 });
  mk(Rt, box(2.3, 0.62, 0.08), [woodDark, woodDark, woodDark, woodDark, signMat, woodDark], dcx, 4.15, IZ + 0.05);
  const poster = (tx, x, y, rz) => mk(Rt, plane(1.02, 1.36), std(0xffffff, { map: tx, roughness: 0.95 }), x, y, IZ + 0.012, { r: [0, 0, rz], cast: false });
  poster(texWanted('$500', 0), -3.0, 3.25, -0.04);
  poster(texWanted('$1000', 1), -1.45, 3.4, 0.05);

  // пианино
  const pg = group(Rt, -2.2, 0, IZ + 0.33);
  mk(pg, box(2.0, 1.36, 0.6), woodPol, 0, 0.68, 0);
  mk(pg, box(2.1, 0.07, 0.68), woodDark, 0, 1.39, 0);
  mk(pg, box(1.86, 0.05, 0.3), [woodDark, woodDark, std(0xffffff, { map: texPianoKeys(), roughness: 0.4 }), woodDark, woodDark, woodDark], 0, 0.8, 0.44);
  mk(pg, box(1.98, 0.5, 0.34), woodPol, 0, 0.5, 0.44);
  mk(pg, box(1.9, 0.3, 0.04), woodPol, 0, 1.0, 0.31, { r: [-0.2, 0, 0] });
  for (const lx of [-0.85, 0.85]) mk(pg, box(0.1, 0.55, 0.1), woodPol, lx, 0.27, 0.6);
  mk(pg, box(0.9, 0.07, 0.36), woodPol, 0, 0.52, 1.05);
  for (const lx of [-0.38, 0.38]) for (const lz of [0.9, 1.2]) mk(pg, box(0.05, 0.5, 0.05), woodDark, lx, 0.25, lz);
  mk(pg, cyl(0.03, 0.04, 0.2, 12), brass, 0.7, 1.52, 0);
  mk(pg, cyl(0.025, 0.025, 0.12, 10), std(0xefe4c8, { roughness: 0.6 }), 0.7, 1.68, 0);

  // стойка бара, табуреты, полки с бутылками, зеркало
  const bz0 = -3.9, bz1 = 1.5, blen = bz1 - bz0, bzc = (bz0 + bz1) / 2;
  const panelTx = ft.map.clone(); panelTx.rotation = PI / 2; panelTx.repeat.set(0.6, 0.6); panelTx.needsUpdate = true;
  mk(Rt, box(0.8, 1.18, blen), std(0xffffff, { map: panelTx, roughness: 0.6, color: 0xb08070 }), -3.5, 0.59, bzc);
  mk(Rt, box(1.0, 0.08, blen + 0.2), woodPol, -3.45, 1.22, bzc);
  const rail = mk(Rt, cyl(0.035, 0.035, blen, 12), brass, -3.0, 0.24, bzc, { r: [PI / 2, 0, 0] });
  rail.castShadow = false;
  for (let k = 0; k < 4; k++) mk(Rt, cyl(0.02, 0.02, 0.2, 8), brass, -3.05, 0.14, bz0 + 0.4 + k * (blen - 0.8) / 3);
  const leather = std(0x6b1f1a, { roughness: 0.5 });
  for (const sz of [-2.8, -1.3, 0.2]) {
    const s = group(Rt, -2.6, 0, sz);
    mk(s, cyl(0.25, 0.23, 0.1, 20), leather, 0, 0.86, 0);
    mk(s, cyl(0.04, 0.05, 0.8, 10), brass, 0, 0.42, 0);
    mk(s, cyl(0.21, 0.23, 0.04, 20), woodDark, 0, 0.02, 0);
    mk(s, new THREE.TorusGeometry(0.17, 0.018, 8, 24), brass, 0, 0.3, 0, { r: [PI / 2, 0, 0] });
  }
  const bottleGeo = new THREE.LatheGeometry(
    [[0, 0], [0.068, 0], [0.074, 0.015], [0.074, 0.25], [0.06, 0.29], [0.026, 0.33], [0.022, 0.42], [0.027, 0.43], [0.02, 0.44], [0, 0.44]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const glassMats = [0x8a4b12, 0x1f4a2a, 0xb8c9bf, 0x4a2a12, 0x6a1a14].map((c) => std(c, { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.86 }));
  for (const sy of [1.9, 2.65]) {
    mk(Rt, box(0.36, 0.05, 5.0), woodDark, IX + 0.18, sy, -1.4);
    for (let k = 0; k < 10; k++) {
      const s = R(0.8, 1.15);
      mk(Rt, bottleGeo, pick(glassMats), IX + 0.18 + R(-0.04, 0.04), sy + 0.025, -3.7 + k * 0.5 + R(-0.08, 0.08), { s: [s, s * R(0.9, 1.2), s] });
    }
  }
  for (const sz of [-3.9, 1.1]) mk(Rt, box(0.36, 0.9, 0.05), woodDark, IX + 0.18, 2.3, sz);
  mk(Rt, box(0.04, 1.15, 4.3), std(0x283038, { metalness: 1, roughness: 0.1 }), IX + 0.02, 3.62, -1.4, { cast: false });
  for (const [y, h, z, d] of [[3.62, 1.3, -3.6, 0.1], [3.62, 1.3, 0.8, 0.1], [4.24, 0.1, -1.4, 4.5], [3.0, 0.1, -1.4, 4.5]]) mk(Rt, box(0.06, h, d), brass, IX + 0.04, y, z);

  // покерный стол
  const tc = new THREE.Vector3(1.2, 0, 1.4);
  const felt = std(0x1d5634, { roughness: 0.95 });
  mk(Rt, cyl(1.2, 1.2, 0.05, 48), felt, tc.x, 0.92, tc.z);
  mk(Rt, new THREE.TorusGeometry(1.22, 0.075, 12, 48), woodPol, tc.x, 0.93, tc.z, { r: [PI / 2, 0, 0] });
  mk(Rt, cyl(1.18, 1.1, 0.14, 40), wood, tc.x, 0.83, tc.z);
  mk(Rt, cyl(0.15, 0.2, 0.78, 16), wood, tc.x, 0.41, tc.z);
  mk(Rt, cyl(0.5, 0.6, 0.08, 24), woodDark, tc.x, 0.04, tc.z);
  const seatA = [0.5, 2.1, 3.6, 5.0];
  seatA.forEach((a, k) => {
    const r = k === 2 ? 2.0 : 1.75;
    const c = group(Rt, tc.x + Math.cos(a) * r, 0, tc.z + Math.sin(a) * r, PI / 2 - a + (k === 2 ? 0.5 : 0));
    mk(c, box(0.52, 0.06, 0.52), wood, 0, 0.5, 0);
    for (const lx of [-0.22, 0.22]) for (const lz of [-0.22, 0.22]) mk(c, box(0.05, 0.5, 0.05), woodDark, lx, 0.25, lz);
    for (const lx of [-0.22, 0.22]) mk(c, box(0.05, 0.62, 0.05), woodDark, lx, 0.84, 0.23);
    mk(c, box(0.5, 0.07, 0.04), wood, 0, 1.08, 0.23);
    mk(c, box(0.5, 0.05, 0.03), wood, 0, 0.82, 0.23);
  });
  const cardGeo = plane(0.17, 0.24);
  const backMat = std(0xffffff, { map: texCardBack('#7a1a16', '#e8d4a8'), roughness: 0.6, side: THREE.DoubleSide });
  const faces = [['A', '♠'], ['K', '♥'], ['Q', '♦'], ['J', '♣'], ['10', '♥']].map(([r, s]) => std(0xffffff, { map: texPlayCard(r, s), roughness: 0.6 }));
  seatA.forEach((a) => {
    for (let k = 0; k < 2; k++) {
      mk(Rt, cardGeo, backMat, tc.x + Math.cos(a) * 0.82 + Math.cos(a + PI / 2) * (k - 0.5) * 0.12, 0.952 + k * 0.002, tc.z + Math.sin(a) * 0.82 + Math.sin(a + PI / 2) * (k - 0.5) * 0.12, { r: [-PI / 2, 0, -a + PI / 2 + (k - 0.5) * 0.4], cast: false });
    }
  });
  faces.forEach((m, k) => mk(Rt, cardGeo, m, tc.x - 0.42 + k * 0.21, 0.951, tc.z - 0.05, { r: [-PI / 2, 0, R(-0.06, 0.06)], cast: false }));
  const chipGeo = cyl(0.062, 0.062, 0.016, 18);
  const chipMats = [0xb3261e, 0xe8dcc0, 0x1b1b1b, 0x2a4f8a].map((c) => std(c, { roughness: 0.45 }));
  for (let k = 0; k < 7; k++) {
    const a = R(0, PI * 2), r = R(0.25, 0.5), n = 2 + ((rnd() * 7) | 0), m = pick(chipMats);
    for (let s = 0; s < n; s++) mk(Rt, chipGeo, m, tc.x + Math.cos(a) * r + R(-0.004, 0.004), 0.955 + s * 0.017, tc.z + 0.2 + Math.sin(a) * r * 0.6, { cast: s === n - 1 });
  }
  mk(Rt, bottleGeo, glassMats[0], tc.x + 0.55, 0.945, tc.z + 0.35, { s: 1.1 });
  const shotGeo = cyl(0.04, 0.034, 0.08, 14);
  const shotMat = std(0xd8e4dc, { roughness: 0.05, transparent: true, opacity: 0.5 });
  mk(Rt, shotGeo, shotMat, tc.x + 0.36, 0.985, tc.z + 0.55);
  mk(Rt, shotGeo, shotMat, tc.x - 0.6, 0.985, tc.z + 0.5);
  const dealCard = mk(Rt, cardGeo, backMat, tc.x, 0.96, tc.z, { r: FLAT, cast: false });

  // висячие лампы
  const lamps = [];
  const shadeOut = std(0x1f3a2c, { roughness: 0.35, metalness: 0.4 });
  const shadeIn = std(0xf0e4c8, { roughness: 0.6, side: THREE.BackSide, emissive: 0x6a4a20, emissiveIntensity: 0.6 });
  const bulbMat = glow(room, 0xffd08a, 4.5);
  const chainMat = std(0x2a2520, { metalness: 0.8, roughness: 0.4 });
  const makeLamp = (x, z, len, withSpot) => {
    const pivot = group(Rt, x, H - 0.36, z);
    mk(pivot, cyl(0.012, 0.012, len, 6), chainMat, 0, -len / 2, 0, { cast: false });
    const l = group(pivot, 0, -len, 0);
    mk(l, cyl(0.05, 0.08, 0.08, 14), brass, 0, 0.02, 0);
    mk(l, cyl(0.1, 0.46, 0.28, 32, true), shadeOut, 0, -0.14, 0, { cast: true });
    mk(l, cyl(0.1, 0.46, 0.28, 32, true), shadeIn, 0, -0.14, 0, { cast: false });
    mk(l, sph(0.11), bulbMat, 0, -0.2, 0, { cast: false, recv: false });
    sprite(room, l, TX.glow, 0xffb060, 0.5, 1.3, 0, -0.22, 0);
    const pl = addLight(room, new THREE.PointLight(0xffaa5e, withSpot ? 11 : 26, 0, 2), withSpot ? 11 : 26);
    pl.position.set(0, -0.3, 0); l.add(pl);
    const lights = [pl];
    if (withSpot) {
      const sp = addLight(room, new THREE.SpotLight(0xffb46b, 70, 0, 1.0, 0.75, 2), 70);
      sp.position.set(0, -0.25, 0); l.add(sp);
      const tg = new THREE.Object3D(); tg.position.set(x, 0, z); Rt.add(tg); sp.target = tg;
      if (!LOW) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -0.0006; sp.shadow.camera.near = 0.3; sp.shadow.camera.far = 7; sp.shadow.radius = 4; }
      lights.push(sp);
    }
    lamps.push({ pivot, lights });
  };
  makeLamp(tc.x, tc.z, 1.6, true);
  makeLamp(-3.5, -1.5, 1.25, false);

  // кактус, бочка, шляпа
  const terracotta = std(0x9a4a2a, { roughness: 0.9 });
  const cactusMat = std(0x3f6b3a, { roughness: 0.7 });
  const cg = group(Rt, 4.15, 0, 4.0);
  mk(cg, cyl(0.32, 0.25, 0.46, 20), terracotta, 0, 0.23, 0);
  mk(cg, new THREE.CapsuleGeometry(0.16, 1.0, 6, 14), cactusMat, 0, 1.0, 0);
  mk(cg, new THREE.CapsuleGeometry(0.09, 0.32, 6, 10), cactusMat, 0.26, 1.18, 0);
  mk(cg, new THREE.CapsuleGeometry(0.08, 0.18, 6, 10), cactusMat, 0.17, 0.98, 0, { r: [0, 0, PI / 2] });
  mk(cg, new THREE.CapsuleGeometry(0.08, 0.26, 6, 10), cactusMat, -0.24, 1.32, 0);
  mk(cg, new THREE.CapsuleGeometry(0.07, 0.14, 6, 10), cactusMat, -0.16, 1.14, 0, { r: [0, 0, PI / 2] });
  const barrelGeo = new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.4, 0.2], [0.42, 0.45], [0.4, 0.7], [0.36, 0.9], [0, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  const bandGeo = new THREE.TorusGeometry(0.39, 0.018, 6, 28);
  const iron = std(0x2a2623, { metalness: 0.7, roughness: 0.5 });
  const brl = group(Rt, 4.05, 0, 2.75);
  mk(brl, barrelGeo, std(0x5a361c, { roughness: 0.8 }));
  for (const by of [0.13, 0.77]) mk(brl, bandGeo, iron, 0, by, 0, { r: [PI / 2, 0, 0], s: [1, 1, 1] });
  const hat = group(brl, 0.02, 0.9, 0, 0.6);
  const felt2 = std(0x5e3f22, { roughness: 0.95 });
  mk(hat, cyl(0.34, 0.34, 0.025, 28), felt2, 0, 0.015, 0, { s: [1, 1, 0.86] });
  mk(hat, cyl(0.15, 0.18, 0.18, 20), felt2, 0, 0.11, 0, { s: [1, 1, 0.86] });
  mk(hat, cyl(0.182, 0.182, 0.035, 20), std(0x2a1a10), 0, 0.045, 0, { s: [1, 1, 0.86] });

  // пыль в лучах
  const dust = particles(room, Rt, LOW ? 60 : 130, 0xffd6a0, 0.06, (d) => Object.assign(d, { x: R(-4.5, 4.8), y: R(0.3, 5), z: R(-4.6, 4.8), b: R(0.3, 1), s: R(0.5, 1.5), p: R(0, 6.28) }), 0.75);
  const dustBase = dust.data.map((d) => ({ ...d }));

  const doorSw = { t0: -10, amp: 0, next: 2 };
  const deal = { t0: 0, k: 0 };
  const dealerA = 1.2;
  room.tick.push((t) => {
    lamps.forEach((L, k) => {
      const sw = 0.03 + room.hover * 0.02;
      L.pivot.rotation.z = Math.sin(t * 0.9 + k * 2) * sw;
      L.pivot.rotation.x = Math.sin(t * 0.67 + k) * sw * 0.7;
      const f = 1 + 0.06 * flick(t * 1.2, k * 10);
      L.lights.forEach((l) => { l.userData.f = f; });
    });
    bulbMat.userData.f = 1 + 0.06 * flick(t * 1.2, 0);
    if (t > doorSw.next) { doorSw.t0 = t; doorSw.amp = R(0.5, 0.95); doorSw.next = t + R(6, 11); }
    const tau = t - doorSw.t0;
    const a = doorSw.amp * Math.exp(-1.2 * tau) * Math.sin(5.2 * tau) + Math.sin(t * 0.8) * 0.02;
    hingeL.rotation.y = -a; hingeR.rotation.y = a;
    const per = 1.15;
    if (t - deal.t0 > per) { deal.t0 = t; deal.k = (deal.k + 1) % seatA.length; }
    const p = clamp((t - deal.t0) / 0.7);
    const e = ease(p);
    const sa = seatA[deal.k];
    const sx = tc.x + Math.cos(dealerA) * 0.35, sz = tc.z + Math.sin(dealerA) * 0.35;
    const ex = tc.x + Math.cos(sa) * 0.78, ez = tc.z + Math.sin(sa) * 0.78;
    dealCard.position.set(sx + (ex - sx) * e, 0.962 + Math.sin(p * PI) * 0.22, sz + (ez - sz) * e);
    dealCard.rotation.set(-PI / 2, 0, -sa + PI / 2 + (1 - e) * PI * 2);
    dust.data.forEach((d, k) => {
      const b = dustBase[k];
      d.x = b.x + Math.sin(t * 0.13 * b.s + b.p) * 0.4;
      d.y = b.y + Math.sin(t * 0.21 * b.s + b.p * 2) * 0.3;
      d.z = b.z + Math.cos(t * 0.11 * b.s + b.p) * 0.4;
    });
    dust.write();
  });
  return room;
}

/* ---------- комната 2: лаунж ГРЯЗЬ ---------- */
function buildLounge(i) {
  const floorTx = texLoungeFloor();
  const room = makeRoom(i, std(0xffffff, { map: floorTx, roughness: 0.16, metalness: 0.3, color: 0xd8d8e0 }));
  const Rt = room.root;
  const wallTx = texLoungeWall(); wallTx.repeat.set(1 / W, 1 / H);
  const black = std(0x0b0b0d, { roughness: 0.4, metalness: 0.2 });
  buildWalls(room, { face: std(0xffffff, { map: wallTx, roughness: 0.55 }), side: black, cap: black });
  const red = '#ff2a44';
  const ledMat = glow(room, red, 2.6);
  const o = { cast: false, recv: false };
  mk(Rt, box(W - TW, 0.04, 0.04), ledMat, TW / 2, H + 0.14, IZ - 0.02, o);
  mk(Rt, box(0.04, 0.04, D - TW), ledMat, IX - 0.02, H + 0.14, TW / 2, o);
  mk(Rt, box(W - TW, 0.03, 0.03), ledMat, TW / 2, 0.03, IZ + 0.03, o);
  mk(Rt, box(0.03, 0.03, D - TW), ledMat, IX + 0.03, 0.03, TW / 2, o);
  mk(Rt, box(0.05, H - 0.2, 0.05), ledMat, IX + 0.04, H / 2, IZ + 0.04, o);

  // неоновая вывеска с подтёками
  const sign = texSign();
  const sw = 7.4, sh = sw * 640 / 2048, sx = 0.75, sy = 3.6;
  const signMat = glow(room, 0xffffff, 2.4, { map: sign.tex, transparent: true, alphaTest: 0.05, depthWrite: false });
  mk(Rt, plane(sw, sh), signMat, sx, sy, IZ + 0.03, o);
  sprite(room, Rt, TX.glow, 0xff2040, 0.35, [9, 4], sx, sy - 0.2, IZ + 0.3);
  const signLight = addLight(room, new THREE.PointLight(0xff2a44, 22, 0, 2), 22);
  signLight.position.set(sx, sy - 0.3, IZ + 0.9); Rt.add(signLight);
  const dripMat = std(0xb00d24, { roughness: 0.12, metalness: 0.1, emissive: 0x4a000c, transparent: true });
  const dripGeo = box(0.05, 1, 0.02), bulbGeo = sph(0.034, 10, 8);
  const baseY = sy + (0.5 - sign.base) * sh;
  const drips = [];
  for (let k = 0; k < (LOW ? 5 : 8); k++) {
    const m = dripMat.clone();
    const trail = mk(Rt, dripGeo, m, 0, 0, IZ + 0.025, o);
    const bulb = mk(Rt, bulbGeo, m, 0, 0, IZ + 0.035, { s: [1, 1.4, 0.6], cast: false, recv: false });
    drips.push({ m, trail, bulb, t0: R(-8, 0), dur: 1, len: 1, x: 0, y0: baseY });
  }
  const respawn = (d, t) => {
    d.t0 = t; d.dur = R(6, 11); d.len = R(0.5, 2.0);
    d.x = sx + (pick(sign.seeds) - 0.5) * sw; d.y0 = baseY + R(-0.02, 0.04);
  };
  drips.forEach((d) => respawn(d, R(-9, 0)));

  // световой короб с логотипом и неон 18+
  const markTx = texMark();
  mk(Rt, plane(1.7, 1.7), std(0xffffff, { map: markTx, emissiveMap: markTx, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4 }), IX + 0.045, 3.15, -1.4, { r: [0, PI / 2, 0], cast: false });
  mk(Rt, box(0.06, 1.82, 1.82), black, IX + 0.01, 3.15, -1.4);
  const n18 = glow(room, 0xffffff, 2.6, { map: texNeon18(), transparent: true, alphaTest: 0.04, depthWrite: false });
  mk(Rt, plane(1.3, 0.65), n18, IX + 0.03, 3.4, 2.9, { r: [0, PI / 2, 0], cast: false, recv: false });

  // диван, кресла, столик
  const velvet = new THREE.MeshPhysicalMaterial({ color: 0x5c0a18, roughness: 0.85, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color(0xff4d6a) });
  const sofa = group(Rt, IX + 0.55, 0, -1.4);
  mk(sofa, rbox(1.0, 0.42, 4.6, 0.06), velvet, 0, 0.21, 0);
  mk(sofa, rbox(0.3, 0.96, 4.6, 0.08), velvet, -0.4, 0.6, 0);
  for (const z of [-2.42, 2.42]) mk(sofa, rbox(1.0, 0.64, 0.3, 0.08), velvet, 0, 0.32, z);
  for (const z of [-1.5, 0, 1.5]) {
    mk(sofa, rbox(0.86, 0.17, 1.44, 0.07), velvet, 0.06, 0.5, z);
    mk(sofa, rbox(0.22, 0.62, 1.44, 0.09), velvet, -0.18, 0.88, z, { r: [0, 0, -0.14] });
  }
  const armchair = (x, z, ry) => {
    const a = group(Rt, x, 0, z, ry);
    mk(a, rbox(0.95, 0.42, 0.95, 0.06), velvet, 0, 0.21, 0);
    mk(a, rbox(0.95, 0.9, 0.24, 0.08), velvet, 0, 0.6, -0.38);
    for (const ax of [-0.42, 0.42]) mk(a, rbox(0.18, 0.62, 0.95, 0.07), velvet, ax, 0.33, 0);
    mk(a, rbox(0.7, 0.15, 0.72, 0.06), velvet, 0, 0.49, 0.06);
  };
  armchair(-0.75, -2.7, -PI / 2 + 0.35);
  armchair(-0.75, -0.1, -PI / 2 - 0.35);
  const tcx = -2.45, tcz = -1.4;
  const lacquer = std(0x060607, { roughness: 0.12, metalness: 0.35 });
  mk(Rt, rbox(1.3, 0.08, 2.5, 0.03), lacquer, tcx, 0.46, tcz);
  mk(Rt, box(1.0, 0.4, 2.2), black, tcx, 0.21, tcz);
  const edge = glow(room, red, 2.2);
  mk(Rt, box(1.02, 0.02, 0.02), edge, tcx, 0.4, tcz + 1.11, o);
  mk(Rt, box(1.02, 0.02, 0.02), edge, tcx, 0.4, tcz - 1.11, o);
  mk(Rt, box(0.02, 0.02, 2.22), edge, tcx + 0.51, 0.4, tcz, o);
  // карты из колоды ГРЯЗИ: красная — суперсила, белые — подвохи
  const POWER = 'Ты умеешь летать';
  const CATCHES = ['…но только задом наперёд', '…но только в мокрых носках', '…но только по вторникам', '…но только в присутствии тёщи', '…но только в костюме курицы'];
  const qTx = texQuestion(POWER);
  const ansMats = CATCHES.map((a) => std(0xffffff, { map: texAnswer(a), roughness: 0.5, emissive: 0xfff3e0, emissiveIntensity: 0 }));
  const creamBack = std(0xffffff, { map: texCreamBack(), roughness: 0.5 });
  const redBack = std(0x9c0c24, { roughness: 0.5 });
  const qMat = std(0xffffff, { map: qTx, roughness: 0.45, emissive: 0xffffff, emissiveMap: qTx, emissiveIntensity: 0.25 });
  mk(Rt, plane(0.48, 0.67), qMat, tcx + 0.1, 0.505, tcz, { r: [-PI / 2, 0, PI / 2 + 0.1], cast: false });
  ansMats.forEach((m, k) => mk(Rt, plane(0.4, 0.56), k % 2 ? m : creamBack, tcx + R(-0.25, 0.3), 0.503 + k * 0.001, tcz + (k - 2) * 0.42, { r: [-PI / 2, 0, PI / 2 + R(-0.35, 0.35)], cast: false }));
  mk(Rt, box(0.4, 0.1, 0.56), [redBack, redBack, qMat, redBack, redBack, redBack], tcx - 0.35, 0.55, tcz + 0.85, { r: [0, 0.2, 0] });

  // парящие карты над столиком
  const cardFront = (map) => map;
  const ring = group(Rt, tcx + 0.35, 2.45, tcz);
  const qCard = new THREE.Group(); ring.parent.add(qCard); qCard.position.copy(ring.position);
  const bigQ = new THREE.PlaneGeometry(0.78, 1.09);
  mk(qCard, bigQ, qMat, 0, 0, 0.004, { cast: false });
  mk(qCard, bigQ, redBack, 0, 0, -0.004, { r: [0, PI, 0], cast: false });
  qCard.rotation.y = BASE_AZ - 0.15;
  const ansGeo = new THREE.PlaneGeometry(0.56, 0.78);
  const ringCards = ansMats.map((m, k) => {
    const a = (k / ansMats.length) * PI * 2;
    const holder = group(ring, Math.sin(a) * 1.35, 0, Math.cos(a) * 1.35, a);
    const card = new THREE.Group(); holder.add(card);
    mk(card, ansGeo, cardFront(m), 0, 0, 0.004, { cast: false });
    mk(card, ansGeo, creamBack, 0, 0, -0.004, { r: [0, PI, 0], cast: false });
    card.rotation.x = -0.08;
    return { holder, card, m };
  });
  const pick5 = { k: -1, t0: 0, next: 3 };

  // сцена для судьи с микрофоном
  const stage = new THREE.Vector3(2.5, 0, -2.3);
  mk(Rt, cyl(1.6, 1.65, 0.16, 48), lacquer, stage.x, 0.08, stage.z);
  const stageRing = glow(room, red, 2.4);
  mk(Rt, new THREE.TorusGeometry(1.62, 0.018, 6, 80), stageRing, stage.x, 0.165, stage.z, { r: [PI / 2, 0, 0], cast: false, recv: false });
  const chrome = std(0xd8d8dc, { metalness: 1, roughness: 0.18 });
  const mic = group(Rt, stage.x, 0.16, stage.z, 0.6);
  mk(mic, cyl(0.2, 0.24, 0.03, 24), chrome, 0, 0.015, 0);
  mk(mic, cyl(0.016, 0.016, 1.42, 10), chrome, 0, 0.72, 0);
  mk(mic, cyl(0.012, 0.012, 0.3, 8), chrome, 0, 1.45, 0.1, { r: [0.7, 0, 0] });
  mk(mic, new THREE.CapsuleGeometry(0.045, 0.1, 6, 14), std(0x222226, { metalness: 0.8, roughness: 0.35 }), 0, 1.56, 0.22, { r: [0.9, 0, 0] });

  // бархатные ограждения
  const posts = [[-3.9, 4.55], [-1.4, 4.55], [1.1, 4.55]];
  const brass = std(0xc9a45c, { metalness: 1, roughness: 0.3 });
  posts.forEach(([x, z]) => {
    mk(Rt, cyl(0.16, 0.18, 0.04, 24), brass, x, 0.02, z);
    mk(Rt, cyl(0.03, 0.03, 1.0, 12), brass, x, 0.52, z);
    mk(Rt, sph(0.055), brass, x, 1.05, z);
  });
  for (let k = 0; k < posts.length - 1; k++) {
    const [x0, z0] = posts[k], [x1, z1] = posts[k + 1];
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, 0.98, z0), new THREE.Vector3((x0 * 2 + x1) / 3, 0.8, z0), new THREE.Vector3((x0 + x1 * 2) / 3, 0.8, z1), new THREE.Vector3(x1, 0.98, z1)]);
    mk(Rt, new THREE.TubeGeometry(curve, 24, 0.035, 8, false), velvet, 0, 0, 0);
  }

  // свет: прожектор над столиком с видимым конусом и бегающий красный луч
  const spotPos = new THREE.Vector3(tcx + 0.2, 6.4, tcz + 0.6), spotTgt = new THREE.Vector3(tcx, 0.4, tcz);
  const spot = addLight(room, new THREE.SpotLight(0xfff0e6, 80, 0, 0.42, 0.6, 2), 80);
  spot.position.copy(spotPos); Rt.add(spot);
  const st = new THREE.Object3D(); st.position.copy(spotTgt); Rt.add(st); spot.target = st;
  if (!LOW) { spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0005; spot.shadow.camera.near = 1; spot.shadow.camera.far = 9; spot.shadow.radius = 3; }
  const len = spotPos.distanceTo(spotTgt);
  const coneMat = fx(room, new THREE.MeshBasicMaterial({ color: 0xfff1e6, alphaMap: TX.fadeV, transparent: true, opacity: 0.075, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0.075);
  const cone = mk(Rt, new THREE.CylinderGeometry(0.06, Math.tan(0.42) * len, len, 40, 1, true), coneMat, 0, 0, 0, o);
  cone.position.copy(spotPos).add(spotTgt).multiplyScalar(0.5);
  cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), spotPos.clone().sub(spotTgt).normalize());
  const sweep = addLight(room, new THREE.SpotLight(0xff2a44, 70, 0, 0.32, 0.55, 2), 70);
  sweep.position.set(4.4, 6.2, 3.6); Rt.add(sweep);
  const swT = new THREE.Object3D(); Rt.add(swT); sweep.target = swT;
  if (!LOW) { const fill = addLight(room, new THREE.PointLight(0xff5f8a, 7, 0, 2), 7); fill.position.set(-2.5, 2.4, 2.6); Rt.add(fill); }
  // подсветка стен снизу: видно рифлёные панели
  for (const [x, z, tx, tz] of [[IX + 0.25, 3.4, IX, 3.4], [-3.4, IZ + 0.25, -3.4, IZ], [4.2, IZ + 0.25, 4.2, IZ]]) {
    const up = addLight(room, new THREE.SpotLight(0xff3550, 26, 0, 0.75, 0.9, 2), 26);
    up.position.set(x, 0.12, z); Rt.add(up);
    const ut = new THREE.Object3D(); ut.position.set(tx, 3.2, tz); Rt.add(ut); up.target = ut;
    if (LOW) break;
  }

  // дымка
  const haze = [];
  for (let k = 0; k < 4; k++) haze.push(sprite(room, Rt, TX.smoke, 0xff3050, 0.07, 5.5, R(-3, 3), R(1.2, 3.2), R(-3, 2)));
  const hazeBase = haze.map((s) => s.position.clone());

  const fl = { t0: -5, next: 3 }, f18 = { t0: -5, next: 5, off: 0 };
  room.tick.push((t, dt) => {
    if (t > fl.next) { fl.t0 = t; fl.next = t + R(5, 11); }
    const ft = t - fl.t0;
    signMat.userData.f = ft < 0.4 ? (Math.sin(ft * 95) > 0.1 ? 0.3 : 1) : 1 + 0.03 * flick(t, 3);
    if (t > f18.next) { f18.t0 = t; f18.next = t + R(4, 9); f18.off = rnd() < 0.4 ? R(0.5, 1.1) : 0; }
    const f8 = t - f18.t0;
    n18.userData.f = f8 < f18.off ? 0.05 : f8 < f18.off + 0.3 ? (Math.sin(f8 * 120) > 0 ? 0.2 : 1) : 1;
    drips.forEach((d) => {
      const p = (t - d.t0) / d.dur;
      if (p > 1.25) { respawn(d, t); return; }
      const l = Math.max(0.001, d.len * easeOut(clamp(p)));
      d.trail.scale.y = l; d.trail.position.set(d.x, d.y0 - l / 2, IZ + 0.025);
      d.bulb.position.set(d.x, d.y0 - l, IZ + 0.035);
      d.m.opacity = p > 1 ? 1 - (p - 1) / 0.25 : 1;
    });
    ring.rotation.y = t * 0.22;
    qCard.position.y = ring.position.y + Math.sin(t * 1.1) * 0.07;
    qCard.rotation.y = BASE_AZ - 0.15 + Math.sin(t * 0.45) * 0.3;
    if (t > pick5.next) { pick5.k = (pick5.k + 1 + ((rnd() * 3) | 0)) % ringCards.length; pick5.t0 = t; pick5.next = t + 5; }
    ringCards.forEach((c, k) => {
      const p = k === pick5.k ? clamp((t - pick5.t0) / 1.8) : 1;
      const up = Math.sin(p * PI);
      c.card.position.y = Math.sin(t * 1.3 + k) * 0.06 + up * 0.38;
      c.card.position.z = up * 0.25;
      c.card.rotation.y = k === pick5.k ? ease(p) * PI * 2 : 0;
      c.m.emissiveIntensity = up * 0.6;
    });
    swT.position.set(stage.x + Math.cos(t * 0.55) * 1.4, 0.2, stage.z + Math.sin(t * 0.55) * 1.2);
    stageRing.userData.f = 0.8 + 0.2 * Math.sin(t * 2.2);
    haze.forEach((s, k) => {
      const b = hazeBase[k];
      s.position.set(b.x + Math.sin(t * 0.07 + k) * 1.2, b.y + Math.sin(t * 0.11 + k * 2) * 0.3, b.z + Math.cos(t * 0.06 + k) * 1.0);
      s.material.rotation += dt * 0.02 * (k % 2 ? 1 : -1);
    });
  });
  return room;
}

/* ---------- комната 3: подземелье ---------- */
function buildDungeon(i) {
  const fl = stoneTex(1024, 1024, { rh: [92, 150], len: [100, 190], gap: 4, jit: 6, mortar: '#0d0b09', palette: ['#4a463f', '#3f3b35', '#524c43', '#3a3a38', '#46413a'], moss: 70 });
  const room = makeRoom(i, std(0xffffff, { map: fl.map, bumpMap: fl.bump, bumpScale: 1.6, roughness: 0.92 }));
  const Rt = room.root;
  const wl = stoneTex(1024, 564, { rh: [44, 62], len: [70, 150], gap: 3, jit: 3, mortar: '#0e0d0c', palette: ['#45423f', '#3b3936', '#4d4943', '#36383a', '#423e39'], moss: 90, mossBottom: true, streaks: 26 });
  wl.map.repeat.set(1 / W, 1 / H); wl.bump.repeat.set(1 / W, 1 / H);
  const wallMat = std(0xffffff, { map: wl.map, bumpMap: wl.bump, bumpScale: 2.2, roughness: 0.95 });
  const stoneSide = std(0x2e2c29, { roughness: 0.95 });
  // левая стена с аркой
  const a = D / 2 - 1.8, b = D / 2 + 0.4, ar = (b - a) / 2, acx = a + ar, asy = 1.9;
  const left = new THREE.Shape();
  left.moveTo(0, 0); left.lineTo(a, 0); left.lineTo(a, asy); left.absarc(acx, asy, ar, PI, 0, true); left.lineTo(b, 0); left.lineTo(D - TW, 0); left.lineTo(D - TW, H); left.lineTo(0, H); left.closePath();
  buildWalls(room, { face: wallMat, side: stoneSide, cap: std(0x3a3733, { roughness: 0.95 }), leftShape: left, capH: 0.18 });
  const arch = new THREE.Shape(), aw = 0.34;
  arch.moveTo(a - aw, 0); arch.lineTo(a - aw, asy); arch.absarc(acx, asy, ar + aw, PI, 0, true); arch.lineTo(b + aw, 0); arch.lineTo(b, 0); arch.lineTo(b, asy); arch.absarc(acx, asy, ar, 0, PI, false); arch.lineTo(a, 0); arch.closePath();
  const archMat = std(0xd8cfc0, { map: wl.map, bumpMap: wl.bump, bumpScale: 2.2, roughness: 0.9 });
  mk(Rt, new THREE.ExtrudeGeometry(arch, { depth: 0.16, bevelEnabled: false, curveSegments: 32 }), [archMat, stoneSide], IX, 0, D / 2, { r: [0, PI / 2, 0] });
  // за аркой — тёмный коридор и глаза
  mk(Rt, plane(2 * ar + 0.3, asy + ar + 0.2), new THREE.MeshBasicMaterial({ color: 0x020202 }), -W / 2 - 0.03, (asy + ar + 0.2) / 2, D / 2 - acx, { r: [0, PI / 2, 0], cast: false, recv: false });
  const eyeMat = glow(room, 0xff3a1a, 3.5);
  const eyes = group(Rt, -W / 2 + 0.02, 1.5, D / 2 - acx + 0.2, PI / 2);
  for (const ex of [-0.12, 0.12]) mk(eyes, sph(0.045, 10, 8), eyeMat, ex, 0, 0, { s: [1, 0.6, 0.4], cast: false, recv: false });
  sprite(room, Rt, TX.glow, 0x3fae7a, 0.14, 1.8, -W / 2 + 0.1, 0.5, D / 2 - acx);
  // приоткрытая дверь
  const dw = ar * 2 - 0.06, dr = dw / 2;
  const ds = new THREE.Shape();
  ds.moveTo(0, 0); ds.lineTo(dw, 0); ds.lineTo(dw, asy); ds.absarc(dr, asy, dr, 0, PI, false); ds.lineTo(0, 0);
  const doorTx = texDoorPlanks(); doorTx.repeat.set(1 / dw, 1 / (asy + dr));
  const doorPivot = group(Rt, IX - 0.02, 0, D / 2 - b + 0.03);
  mk(doorPivot, new THREE.ExtrudeGeometry(ds, { depth: 0.1, bevelEnabled: false, curveSegments: 24 }), [std(0xffffff, { map: doorTx, roughness: 0.85 }), std(0x24160c)], 0, 0, 0, { r: [0, -PI / 2, 0] });
  const ironM = std(0x2a2b2c, { metalness: 0.8, roughness: 0.45 });
  mk(doorPivot, new THREE.TorusGeometry(0.11, 0.022, 8, 20), ironM, 0.07, 1.25, dw - 0.32, { r: [0, PI / 2, 0] });
  mk(doorPivot, new THREE.TorusGeometry(0.11, 0.022, 8, 20), ironM, -0.17, 1.25, dw - 0.32, { r: [0, PI / 2, 0] });

  // факелы
  const torches = [];
  const woodM = std(0x3a2414, { roughness: 0.85 });
  for (const [tx, k] of [[-2.6, 0], [2.4, 1]]) {
    const tg = group(Rt, tx, 2.55, IZ);
    mk(tg, box(0.1, 0.32, 0.06), ironM, 0, 0, 0.03);
    mk(tg, new THREE.TorusGeometry(0.06, 0.014, 6, 14), ironM, 0, 0.06, 0.16, { r: [PI / 2, 0, 0] });
    mk(tg, cyl(0.035, 0.05, 0.62, 10), woodM, 0, 0.12, 0.2, { r: [0.35, 0, 0] });
    mk(tg, cyl(0.06, 0.045, 0.1, 10), ironM, 0, 0.42, 0.3, { r: [0.35, 0, 0] });
    const fg = group(tg, 0, 0.6, 0.36);
    const outer = sprite(room, fg, TX.flame, 0xffffff, 0.95, [0.42, 0.84], 0, 0.12, 0);
    const inner = sprite(room, fg, TX.flame, 0xffe2b0, 0.9, [0.22, 0.44], 0, 0.04, 0.02);
    sprite(room, fg, TX.glow, 0xff7a2a, 0.4, 2.4, 0, 0.05, 0);
    const pl = addLight(room, new THREE.PointLight(0xff8a3d, 26, 0, 2), 26);
    pl.position.set(0, 0.1, 0.25); fg.add(pl);
    const soot = mk(Rt, plane(1.0, 1.6), new THREE.MeshBasicMaterial({ map: TX.glow, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }), tx, 3.7, IZ + 0.01, { cast: false, recv: false });
    soot.renderOrder = 1;
    const embers = particles(room, Rt, 18, 0xffa04a, 0.06, (d) => Object.assign(d, { x: 0, y: 0, z: 0, b: 0, life: R(0, 1), sp: R(0.6, 1.1), dx: R(-0.15, 0.15), dz: R(-0.05, 0.15) }));
    const fw = new THREE.Vector3();
    torches.push({ fg, outer, inner, pl, embers, k, fw, tg });
  }
  // цепь
  const chain = group(Rt, 0.0, 4.75, IZ + 0.08);
  const linkGeo = new THREE.TorusGeometry(0.06, 0.016, 6, 12);
  mk(chain, cyl(0.04, 0.04, 0.08, 8), ironM, 0, 0.06, -0.04, { r: [PI / 2, 0, 0] });
  for (let k = 0; k < 11; k++) mk(chain, linkGeo, ironM, 0, -k * 0.1, 0, { r: [0, k % 2 ? PI / 2 : 0, 0], s: [1, 1.35, 1] });
  mk(chain, new THREE.TorusGeometry(0.12, 0.025, 8, 20), ironM, 0, -1.22, 0, { r: [0, PI / 2, 0] });

  // сундук
  const chest = group(Rt, 3.1, 0, -3.5, -0.35);
  const chestWood = std(0xffffff, { map: doorTx, roughness: 0.8, color: 0xc09070 });
  const gold = std(0xd9a640, { metalness: 1, roughness: 0.28 });
  mk(chest, box(1.3, 0.7, 0.8), chestWood, 0, 0.35, 0);
  for (const bx of [-0.45, 0.45]) mk(chest, box(0.08, 0.72, 0.82), gold, bx, 0.35, 0);
  mk(chest, box(1.32, 0.06, 0.82), ironM, 0, 0.04, 0);
  const goldGlow = glow(room, 0xffc04a, 2.4);
  mk(chest, sph(0.5, 20, 10), goldGlow, 0, 0.66, 0, { s: [1.05, 0.22, 0.6], cast: false });
  const coinGeo = cyl(0.05, 0.05, 0.012, 14);
  for (let k = 0; k < 14; k++) mk(chest, coinGeo, gold, R(-0.4, 0.4), 0.7 + R(0, 0.05), R(-0.22, 0.22), { r: [R(-0.5, 0.5), 0, R(-0.5, 0.5)], cast: false });
  const lid = group(chest, 0, 0.7, -0.4);
  const lidGeo = new THREE.CylinderGeometry(0.4, 0.4, 1.3, 24, 1, false, 0, PI); lidGeo.rotateZ(PI / 2);
  mk(lid, lidGeo, chestWood, 0, 0, 0.4);
  for (const bx of [-0.45, 0.45]) { const g = new THREE.CylinderGeometry(0.41, 0.41, 0.08, 24, 1, true, 0, PI); g.rotateZ(PI / 2); mk(lid, g, gold, bx, 0, 0.4); }
  mk(lid, box(0.14, 0.18, 0.04), gold, 0, -0.02, 0.82);
  const chestLight = addLight(room, new THREE.PointLight(0xffc35a, 0, 0, 2), 18);
  chestLight.position.set(0, 1.1, 0.2); chest.add(chestLight);
  for (let k = 0; k < 12; k++) mk(Rt, coinGeo, gold, 3.1 + R(-1.2, 0.6), 0.008, -3.5 + R(0.5, 1.4), { r: [0, R(0, 3), 0], cast: false });
  const sparks = particles(room, chest, 26, 0xffd27a, 0.07, (d) => Object.assign(d, { x: 0, y: 0, z: 0, b: 0, life: R(0, 1), sp: R(0.5, 1), dx: R(-0.4, 0.4), dz: R(-0.2, 0.2) }));

  // стол, кубик, свеча, карты
  const tblX = 0.4, tblZ = 1.0;
  const darkWood = std(0x3b2616, { roughness: 0.8, map: doorTx });
  mk(Rt, rbox(2.7, 0.14, 1.55, 0.04), darkWood, tblX, 0.92, tblZ);
  for (const lx of [-1.15, 1.15]) for (const lz of [-0.6, 0.6]) mk(Rt, box(0.16, 0.86, 0.16), darkWood, tblX + lx, 0.43, tblZ + lz);
  mk(Rt, box(2.3, 0.08, 0.08), darkWood, tblX, 0.25, tblZ);
  for (const [x, z] of [[tblX - 0.7, tblZ + 1.25], [tblX + 0.8, tblZ - 1.2]]) {
    const s = group(Rt, x, 0, z, R(0, 3));
    mk(s, cyl(0.24, 0.24, 0.08, 16), darkWood, 0, 0.55, 0);
    for (let k = 0; k < 3; k++) { const aa = k * PI * 2 / 3; mk(s, cyl(0.03, 0.035, 0.55, 8), darkWood, Math.cos(aa) * 0.15, 0.27, Math.sin(aa) * 0.15, { r: [Math.sin(aa) * 0.15, 0, -Math.cos(aa) * 0.15] }); }
  }
  const dBack = std(0xffffff, { map: texDungeonBack(), roughness: 0.7 });
  const dFaces = [0, 1, 2].map((k) => std(0xffffff, { map: texDungeonFace(k), roughness: 0.8 }));
  const cGeo = plane(0.26, 0.37);
  for (let k = 0; k < 7; k++) mk(Rt, cGeo, dBack, tblX + R(-1.0, 0.2), 1.0 + k * 0.0015, tblZ + R(-0.5, 0.5), { r: [-PI / 2, 0, R(-0.8, 0.8)], cast: false });
  dFaces.forEach((m, k) => mk(Rt, cGeo, m, tblX + 0.35 + k * 0.3, 1.0, tblZ + 0.3 + R(-0.05, 0.05), { r: [-PI / 2, 0, R(-0.15, 0.15)], cast: false }));
  const die = mk(Rt, new THREE.IcosahedronGeometry(0.15, 0), std(0xe6dcc4, { roughness: 0.45, flatShading: true }), tblX + 0.85, 1.12, tblZ - 0.35);
  const dieRest = die.position.y;
  const candle = group(Rt, tblX - 0.9, 0.99, tblZ - 0.45);
  mk(candle, cyl(0.07, 0.08, 0.04, 16), ironM, 0, 0.02, 0);
  mk(candle, cyl(0.045, 0.05, 0.24, 14), std(0xe8dcc2, { roughness: 0.6 }), 0, 0.16, 0);
  const cf = sprite(room, candle, TX.flame, 0xffffff, 0.95, [0.12, 0.24], 0, 0.33, 0);
  sprite(room, candle, TX.glow, 0xffa040, 0.35, 0.8, 0, 0.33, 0);
  let candleLight = null;
  if (!LOW) { candleLight = addLight(room, new THREE.PointLight(0xffb060, 3, 0, 2), 3); candleLight.position.set(0, 0.4, 0); candle.add(candleLight); }
  mk(Rt, cyl(0.09, 0.085, 0.18, 16), std(0x6a6a6a, { metalness: 0.7, roughness: 0.4 }), tblX + 1.05, 1.08, tblZ + 0.45);
  mk(Rt, new THREE.TorusGeometry(0.06, 0.014, 6, 14), std(0x6a6a6a, { metalness: 0.7, roughness: 0.4 }), tblX + 1.15, 1.08, tblZ + 0.45, { r: [0, 0, 0] });

  // бочки, череп, кости
  const barrelGeo = new THREE.LatheGeometry([[0, 0], [0.36, 0], [0.4, 0.2], [0.42, 0.45], [0.4, 0.7], [0.36, 0.9], [0, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  const bandGeo = new THREE.TorusGeometry(0.39, 0.02, 6, 28);
  const barrelMat = std(0x4a3020, { roughness: 0.85 });
  for (const [x, z] of [[4.1, 3.7], [3.25, 4.15], [4.15, 2.85]]) {
    const bg = group(Rt, x, 0, z, R(0, 3));
    mk(bg, barrelGeo, barrelMat);
    for (const by of [0.13, 0.77]) mk(bg, bandGeo, ironM, 0, by, 0, { r: [PI / 2, 0, 0] });
  }
  const bone = std(0xd9cfb4, { roughness: 0.7 });
  const skull = group(Rt, 4.1, 0.9, 3.7, PI / 4);
  mk(skull, sph(0.17, 18, 14), bone, 0, 0.17, 0, { s: [1, 0.92, 1.12] });
  mk(skull, box(0.17, 0.08, 0.13), bone, 0, 0.05, 0.08);
  for (const ex of [-0.065, 0.065]) mk(skull, sph(0.045, 10, 8), std(0x0a0806, { roughness: 1 }), ex, 0.16, 0.15, { cast: false });
  const boneG = new THREE.CapsuleGeometry(0.025, 0.42, 4, 8);
  mk(Rt, boneG, bone, 2.2, 0.03, -2.3, { r: [PI / 2, 0, 0.6] });
  mk(Rt, boneG, bone, 2.25, 0.05, -2.3, { r: [PI / 2, 0, -0.5] });

  // меч в камне
  const stoneBlock = std(0x55514a, { roughness: 0.9, map: fl.map });
  mk(Rt, rbox(0.9, 0.55, 0.75, 0.12), stoneBlock, 2.0, 0.27, 2.9, { r: [0, 0.4, 0] });
  const blade = group(Rt, 2.0, 0.5, 2.9, 0.4);
  const steel = std(0xc8d0d8, { metalness: 1, roughness: 0.15 });
  mk(blade, box(0.09, 0.9, 0.02), steel, 0, 0.45, 0);
  mk(blade, box(0.42, 0.05, 0.06), gold, 0, 0.92, 0);
  mk(blade, cyl(0.025, 0.025, 0.24, 10), std(0x3a2414, { roughness: 0.7 }), 0, 1.07, 0);
  mk(blade, sph(0.045), gold, 0, 1.21, 0);

  // светящиеся грибы
  const shroomMat = glow(room, '#5fe0a8', 1.9);
  const stemMat = std(0xcfd8c8, { roughness: 0.8, emissive: 0x1a3a2a });
  const shroomCap = new THREE.SphereGeometry(1, 16, 8, 0, PI * 2, 0, PI / 2);
  const shroom = (x, z, s) => {
    mk(Rt, cyl(0.022 * s, 0.03 * s, 0.16 * s, 8), stemMat, x, 0.08 * s, z, { cast: false });
    mk(Rt, shroomCap, shroomMat, x, 0.155 * s, z, { s: [0.09 * s, 0.06 * s, 0.09 * s], cast: false, recv: false });
  };
  for (let k = 0; k < 9; k++) shroom(-4.2 + R(-0.35, 0.45), 4.0 + R(-0.5, 0.45), R(0.8, 1.9));
  for (let k = 0; k < 4; k++) shroom(-4.35 + R(-0.15, 0.3), -1.0 + R(-0.4, 0.4), R(0.7, 1.4));
  sprite(room, Rt, TX.glow, 0x4fd39b, 0.35, 2.2, -4.1, 0.3, 4.0);
  if (!LOW) { const gl = addLight(room, new THREE.PointLight(0x4fd39b, 4, 0, 2), 4); gl.position.set(-4.0, 0.5, 3.8); Rt.add(gl); }

  // паутина в углу
  const web = [];
  const cxw = IX + 0.02, czw = IZ + 0.02, yw = H - 0.05;
  for (let k = 0; k <= 6; k++) {
    const ang = (k / 6) * (PI / 2);
    web.push(cxw, yw, czw, cxw + Math.cos(ang) * 1.5 * 0.707, yw - Math.sin(ang) * 1.5, czw + Math.cos(ang) * 1.5 * 0.707);
  }
  for (let r = 0.3; r < 1.5; r += 0.28) {
    for (let k = 0; k < 6; k++) {
      const a0 = (k / 6) * (PI / 2), a1 = ((k + 1) / 6) * (PI / 2), sag = 0.92;
      web.push(cxw + Math.cos(a0) * r * 0.707, yw - Math.sin(a0) * r, czw + Math.cos(a0) * r * 0.707, cxw + Math.cos(a1) * r * 0.707 * sag, yw - Math.sin(a1) * r * sag, czw + Math.cos(a1) * r * 0.707 * sag);
    }
  }
  const webG = new THREE.BufferGeometry(); webG.setAttribute('position', new THREE.Float32BufferAttribute(web, 3));
  Rt.add(new THREE.LineSegments(webG, fx(room, new THREE.LineBasicMaterial({ color: 0xcfd6d2, transparent: true, opacity: 0.22 }), 0.22)));

  // туман у пола
  const mist = [];
  for (let k = 0; k < 4; k++) mist.push(sprite(room, Rt, TX.smoke, 0x7fb8a0, 0.06, 5, R(-3, 3), 0.5, R(-3, 3)));
  const mistBase = mist.map((s) => s.position.clone());

  const eyeS = { next: 3, t0: -5, hidden: false };
  room.tick.push((t, dt) => {
    torches.forEach((tc) => {
      const f = 1 + 0.18 * flick(t * 1.3, tc.k * 7);
      tc.pl.userData.f = f;
      tc.outer.scale.set(0.42 + 0.04 * Math.sin(t * 9 + tc.k), 0.84 * (0.92 + 0.12 * flick(t * 1.5, tc.k * 3)), 1);
      tc.inner.scale.set(0.22, 0.44 * (0.9 + 0.12 * flick(t * 1.8, tc.k * 5)), 1);
      tc.outer.material.rotation = Math.sin(t * 2.3 + tc.k) * 0.06;
      tc.fg.getWorldPosition(tc.fw); Rt.worldToLocal(tc.fw);
      tc.embers.data.forEach((d) => {
        d.life += dt * d.sp * 0.6;
        if (d.life > 1) { d.life = 0; d.dx = R(-0.2, 0.2); d.dz = R(-0.05, 0.2); }
        d.x = tc.fw.x + d.dx * d.life + Math.sin(t * 3 + d.sp * 10) * 0.03;
        d.y = tc.fw.y + 0.1 + d.life * 1.3;
        d.z = tc.fw.z + d.dz * d.life;
        d.b = (1 - d.life) * (d.life < 0.1 ? d.life * 10 : 1);
      });
      tc.embers.write();
    });
    const cyc = t % 10;
    let open = 0;
    if (cyc > 3.5 && cyc < 4.6) open = ease((cyc - 3.5) / 1.1);
    else if (cyc >= 4.6 && cyc < 8.4) open = 1;
    else if (cyc >= 8.4 && cyc < 9.3) open = 1 - ease((cyc - 8.4) / 0.9);
    lid.rotation.x = -open * 1.15 - (open === 1 ? Math.sin(t * 2) * 0.02 : 0);
    chestLight.userData.f = open * (0.9 + 0.1 * Math.sin(t * 6));
    goldGlow.userData.f = 0.15 + open * 0.85;
    sparks.data.forEach((d) => {
      d.life += dt * d.sp * 0.7;
      if (d.life > 1) { d.life = 0; d.dx = R(-0.45, 0.45); d.dz = R(-0.2, 0.2); }
      d.x = d.dx; d.y = 0.7 + d.life * 1.2; d.z = d.dz + 0.05;
      d.b = open * (1 - d.life) * (0.5 + 0.5 * Math.sin(t * 20 + d.sp * 30));
    });
    sparks.write();
    const dc = t % 6.5;
    if (dc < 0.95) {
      const p = dc / 0.95;
      die.position.y = dieRest + Math.sin(p * PI) * 0.7;
      die.rotation.x += dt * 13; die.rotation.z += dt * 9;
    } else if (dc < 1.3) {
      const p = (dc - 0.95) / 0.35;
      die.position.y = dieRest + Math.sin(p * PI) * 0.1;
      die.rotation.x += dt * 4;
    } else die.position.y = dieRest;
    if (t > eyeS.next) {
      eyeS.t0 = t; eyeS.next = t + R(2.5, 5.5);
      if (rnd() < 0.25) eyeS.hidden = !eyeS.hidden;
      if (!eyeS.hidden) eyes.position.y = 1.5 + R(-0.25, 0.2);
    }
    const bl = t - eyeS.t0;
    eyes.scale.y = eyeS.hidden ? 0.001 : bl < 0.16 ? Math.max(0.05, Math.abs(Math.cos(bl / 0.16 * PI))) : 1;
    shroomMat.userData.f = 0.8 + 0.2 * Math.sin(t * 1.4);
    chain.rotation.z = Math.sin(t * 0.7) * 0.04;
    chain.rotation.x = Math.sin(t * 0.5 + 1) * 0.03;
    doorPivot.rotation.y = 0.95 + Math.sin(t * 0.35) * 0.05;
    cf.scale.set(0.12, 0.24 * (0.9 + 0.15 * flick(t * 2, 9)), 1);
    if (candleLight) candleLight.userData.f = 1 + 0.2 * flick(t * 2, 9);
    mist.forEach((s, k) => {
      const b = mistBase[k];
      s.position.set(b.x + Math.sin(t * 0.05 + k * 2) * 1.5, 0.45 + Math.sin(t * 0.2 + k) * 0.1, b.z + Math.cos(t * 0.04 + k) * 1.5);
      s.material.rotation += dt * 0.015;
    });
  });
  return room;
}

/* ---------- у входа: стоянка такси ---------- */
const SWD = 6.6; // ширина улочки: уже комнат — это не комната, а улица перед клубом
function texAsphalt() { // 6,6 × 10 м, 80 пикселей на метр; верх холста — у задней стены
  const [c, g] = cv(528, 800);
  g.fillStyle = '#2b2630'; g.fillRect(0, 0, 528, 800);
  speck(g, 0, 0, 528, 800, 2600, '#ffffff', 0.02, 0.07, 1, 2);
  speck(g, 0, 0, 528, 800, 1800, '#000000', 0.05, 0.16, 1, 3);
  const px = (x) => (x + SWD / 2) * 80, pz = (z) => (z + D / 2) * 80;
  // жёлтая рамка стоянки
  g.strokeStyle = '#f2c230'; g.lineWidth = 7; g.setLineDash([34, 22]);
  g.strokeRect(px(-0.6), pz(-3.0), px(1.75) - px(-0.6), pz(2.1) - pz(-3.0));
  g.setLineDash([]);
  // край дороги и «зебра» у переднего края
  g.fillStyle = 'rgba(240,232,220,.8)'; g.fillRect(px(3.0), 0, 6, 800);
  for (let x = -0.85; x < 3.0; x += 0.9) g.fillRect(px(x), pz(3.75), 36, pz(4.75) - pz(3.75));
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px(-1.1), 0, 22, 800); // тень у бордюра
  return T(c);
}
function texPaving() {
  const [c, g] = cv(256, 256);
  g.fillStyle = '#7d5a52'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = shade('#c98f7a', R(-10, 10)); g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  speck(g, 0, 0, 256, 256, 500, '#000000', 0.03, 0.1, 1, 3);
  return T(c);
}
function texPlaster(base) {
  const [c, g] = cv(256, 256);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  speck(g, 0, 0, 256, 256, 900, '#ffffff', 0.02, 0.06, 1, 3);
  speck(g, 0, 0, 256, 256, 900, '#000000', 0.02, 0.07, 1, 3);
  return T(c);
}
function texMiami() { // панно на торце улицы: закат над бухтой
  const [c, g] = cv(864, 560);
  const sky = g.createLinearGradient(0, 0, 0, 380);
  sky.addColorStop(0, '#3a2a78'); sky.addColorStop(0.45, '#c8408c'); sky.addColorStop(0.8, '#ff8a5a'); sky.addColorStop(1, '#ffd08a');
  g.fillStyle = sky; g.fillRect(0, 0, 864, 560);
  g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(432, 372, 118, PI, 0); g.fill();
  g.fillStyle = '#c8408c'; for (let k = 0; k < 4; k++) g.fillRect(300, 300 + k * 22, 264, 6 + k * 2); // полосы на солнце
  const sea = g.createLinearGradient(0, 372, 0, 560);
  sea.addColorStop(0, '#1f8f9a'); sea.addColorStop(1, '#123a5c');
  g.fillStyle = sea; g.fillRect(0, 372, 864, 188);
  g.fillStyle = 'rgba(255,220,150,.55)'; for (let k = 0; k < 9; k++) g.fillRect(432 - 130 + k * 9, 386 + k * 18, 260 - k * 18, 5);
  // силуэты пальм
  g.strokeStyle = '#1a1030'; g.fillStyle = '#1a1030'; g.lineCap = 'round';
  for (const [x, h, lean] of [[120, 300, 26], [220, 210, -18], [716, 330, -30], [628, 220, 16]]) {
    g.lineWidth = 13; g.beginPath(); g.moveTo(x, 560); g.quadraticCurveTo(x + lean, 560 - h * 0.5, x + lean * 1.6, 560 - h); g.stroke();
    const tx = x + lean * 1.6, ty = 560 - h;
    g.lineWidth = 9;
    for (let k = 0; k < 7; k++) { const a = -PI + k * PI / 6; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * 60, ty + Math.sin(a) * 60 - 22, tx + Math.cos(a) * 104, ty + Math.sin(a) * 52 + 30); g.stroke(); }
  }
  g.fillStyle = '#fff0d6'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  fitFont(g, 'ПАЛЬМА-БЭЙ', 'italic 800', '"Fira Sans", "Golos Text", sans-serif', 84, 620);
  g.shadowColor = 'rgba(26,16,48,.7)'; g.shadowBlur = 12; g.fillText('ПАЛЬМА-БЭЙ', 432, 110); g.shadowBlur = 0;
  return T(c);
}
function texTaxiNeon() {
  const [c, g] = cv(1024, 288);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  fitFont(g, 'ТАКСИ', 'italic 800', '"Fira Sans", "Golos Text", sans-serif', 230, 900);
  g.lineJoin = 'round';
  g.shadowColor = '#ff4fa3'; g.shadowBlur = 34; g.strokeStyle = '#ff4fa3'; g.lineWidth = 16; g.strokeText('ТАКСИ', 512, 150); g.strokeText('ТАКСИ', 512, 150);
  g.shadowBlur = 0; g.strokeStyle = '#ffd3ea'; g.lineWidth = 6; g.strokeText('ТАКСИ', 512, 150);
  return T(c);
}
function texShopWindow() { // освещённая витрина диспетчерской
  const [c, g] = cv(432, 248);
  const gr = g.createLinearGradient(0, 0, 0, 248);
  gr.addColorStop(0, '#ffe2a0'); gr.addColorStop(1, '#ff9d5c');
  g.fillStyle = gr; g.fillRect(0, 0, 432, 248);
  g.fillStyle = 'rgba(90,40,50,.55)'; g.fillRect(40, 150, 150, 98); g.fillRect(250, 120, 60, 128); g.beginPath(); g.arc(280, 100, 26, 0, PI * 2); g.fill(); // стойка и диспетчер
  g.fillStyle = '#1d4a4a'; g.fillRect(0, 0, 432, 10); g.fillRect(0, 238, 432, 10); g.fillRect(0, 0, 10, 248); g.fillRect(422, 0, 10, 248); g.fillRect(211, 0, 10, 248);
  return T(c);
}
function texStripes(a, b) {
  const [c, g] = cv(256, 64);
  for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? a : b; g.fillRect(k * 32, 0, 32, 64); }
  return T(c);
}
function texChecker() {
  const [c, g] = cv(512, 32);
  g.fillStyle = '#fff0d6'; g.fillRect(0, 0, 512, 32);
  g.fillStyle = '#1b1620'; for (let k = 0; k < 32; k++) g.fillRect(k * 16, (k % 2) * 16, 16, 16);
  return T(c);
}
function texTaxiSign() {
  const [c, g] = cv(256, 96);
  g.fillStyle = '#fff3b8'; g.fillRect(0, 0, 256, 96);
  g.fillStyle = '#1b1620'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '800 64px "Fira Sans", "Golos Text", sans-serif'; g.fillText('TAXI', 128, 52);
  return T(c);
}

function buildStreet(i) {
  const w = SWD, ix = -w / 2 + TW;
  const room = makeRoom(i, std(0xffffff, { map: texAsphalt(), roughness: 0.62, metalness: 0.08 }), w, D);
  const Rt = room.root;
  const o = { cast: false, recv: false };
  const TOX = [0, PI / 2, 0]; // плоскость лицом к +x — на левую стену

  // стены: фасад клуба слева и торец улицы с панно
  const coral = texPlaster('#d98672'); coral.repeat.set(0.4, 0.4);
  const face = std(0xffffff, { map: coral, roughness: 0.9 }), dark = std(0x221a22, { roughness: 0.6 });
  const ex = (s) => new THREE.ExtrudeGeometry(s, { depth: TW, bevelEnabled: false });
  mk(Rt, ex(rectShape(w, H)), [face, dark], -w / 2, 0, -D / 2);
  mk(Rt, ex(rectShape(D - TW, H)), [face, dark], -w / 2, 0, D / 2, { r: TOX });
  mk(Rt, box(w + 0.04, 0.12, TW + 0.06), dark, 0, H + 0.06, -D / 2 + TW / 2);
  mk(Rt, box(TW + 0.06, 0.12, D - TW + 0.02), dark, -w / 2 + TW / 2, H + 0.06, TW / 2 + 0.01);
  const cream = std(0xf3e2c8, { roughness: 0.7 }), teal = std(0x1f6f6c, { roughness: 0.5 });
  mk(Rt, box(0.14, 0.16, D - TW), cream, ix + 0.07, 4.98, TW / 2);
  mk(Rt, box(0.1, 0.5, D - TW), std(0x8f4a4a, { roughness: 0.8 }), ix + 0.05, 0.39, TW / 2);
  const led = glow(room, GAMES[i].color, 2.4);
  mk(Rt, box(w - TW, 0.04, 0.04), led, TW / 2, H + 0.14, IZ - 0.02, o);
  mk(Rt, box(0.04, 0.04, D - TW), led, ix - 0.02, H + 0.14, TW / 2, o);

  // тротуар и бордюр
  const pav = texPaving(); pav.repeat.set(2, 10);
  mk(Rt, box(1.9, 0.14, D - TW), std(0xffffff, { map: pav, roughness: 0.85 }), ix + 0.95, 0.07, TW / 2);
  mk(Rt, box(0.12, 0.17, D - TW), std(0xf0d8c0, { roughness: 0.7 }), ix + 1.9, 0.085, TW / 2);

  // панно на торце
  const mural = glow(room, 0xffffff, 0.82, { map: texMiami() });
  mk(Rt, plane(5.4, 3.5), mural, TW / 2, 2.75, IZ + 0.04, o);
  mk(Rt, box(5.7, 0.12, 0.1), cream, TW / 2, 4.56, IZ + 0.06); mk(Rt, box(5.7, 0.12, 0.1), cream, TW / 2, 0.94, IZ + 0.06);
  mk(Rt, box(0.12, 3.74, 0.1), cream, TW / 2 - 2.79, 2.75, IZ + 0.06); mk(Rt, box(0.12, 3.74, 0.1), cream, TW / 2 + 2.79, 2.75, IZ + 0.06);
  const muralLight = addLight(room, new THREE.PointLight(0xff7ab0, 16, 0, 2), 16);
  muralLight.position.set(0.4, 3.0, IZ + 1.6); Rt.add(muralLight);

  // фасад: витрина с маркизой, дверь, неоновая вывеска
  mk(Rt, plane(2.7, 1.55), glow(room, 0xffffff, 1.2, { map: texShopWindow() }), ix + 0.03, 1.9, -1.7, { r: TOX, cast: false, recv: false });
  mk(Rt, box(0.95, 0.06, 3.0), std(0xffffff, { map: texStripes('#1f8f8a', '#f3e2c8'), roughness: 0.8 }), ix + 0.44, 2.9, -1.7, { r: [0, 0, -0.42] });
  mk(Rt, box(0.04, 2.44, 1.31), cream, ix + 0.02, 1.36, 1.95);
  mk(Rt, plane(1.15, 2.3), teal, ix + 0.045, 1.29, 1.95, { r: TOX, cast: false });
  mk(Rt, plane(0.5, 0.62), glow(room, 0xffd9a0, 1.1), ix + 0.055, 1.78, 1.95, { r: TOX, cast: false, recv: false });
  const signMat = glow(room, 0xffffff, 2.3, { map: texTaxiNeon(), transparent: true, alphaTest: 0.05, depthWrite: false }, true);
  mk(Rt, plane(3.7, 1.04), signMat, ix + 0.05, 4.05, -0.2, { r: TOX, cast: false, recv: false });
  sprite(room, Rt, TX.glow, 0xff4fa3, 0.3, [5, 2.6], ix + 0.4, 4.0, -0.2);
  const signLight = addLight(room, new THREE.PointLight(0xff4fa3, 20, 0, 2), 20);
  signLight.position.set(ix + 1.1, 3.7, -0.2); Rt.add(signLight);

  // пальма
  const palm = group(Rt, ix + 0.85, 0.14, -3.3);
  mk(palm, cyl(0.5, 0.5, 0.05, 16), std(0x3a2a22, { roughness: 1 }), 0, 0.03, 0, { cast: false });
  const bark = std(0x8a5f42, { roughness: 0.9 });
  let tx = 0, ty = 0;
  for (let k = 0; k < 7; k++) { mk(palm, cyl(0.15 - k * 0.012, 0.17 - k * 0.012, 0.66, 8), bark, tx, ty + 0.33, 0, { r: [0, 0, -0.07 * k] }); tx += 0.045 * k; ty += 0.62; }
  const crown = group(palm, tx, ty + 0.06, 0);
  const leafMat = std(0x2f9a56, { roughness: 0.7, emissive: 0x06220f });
  // лист из двух звеньев: первое тянется вверх и в сторону, второе свисает
  const leafA = new THREE.CylinderGeometry(0.3, 0.2, 1.15, 4); leafA.scale(0.1, 1, 1); leafA.translate(0, 0.575, 0);
  const leafB = new THREE.ConeGeometry(0.3, 1.45, 4); leafB.scale(0.1, 1, 1); leafB.translate(0, 0.725, 0);
  for (let k = 0; k < 10; k++) {
    const g2 = group(crown, 0, 0, 0, k * PI * 2 / 10 + 0.2);
    const a = group(g2, 0, 0, 0); a.rotation.z = -(0.62 + (k % 3) * 0.2);
    mk(a, leafA, leafMat);
    const b2 = group(a, 0, 1.13, 0); b2.rotation.z = -(0.75 + (k % 2) * 0.25);
    mk(b2, leafB, leafMat);
  }
  mk(crown, sph(0.2, 10, 8), std(0x6a4a30, { roughness: 0.9 }), 0, -0.02, 0);

  // фонарь
  const lamp = group(Rt, ix + 1.55, 0.14, 3.35);
  const iron = std(0x1d4a4a, { roughness: 0.5, metalness: 0.4 });
  mk(lamp, cyl(0.05, 0.075, 3.9, 10), iron, 0, 1.95, 0);
  mk(lamp, box(1.0, 0.06, 0.06), iron, 0.46, 3.86, 0);
  mk(lamp, rbox(0.4, 0.12, 0.24, 0.04), iron, 0.95, 3.8, 0);
  mk(lamp, sph(0.11, 12, 8), glow(room, 0xffd9a0, 3.2), 0.95, 3.71, 0, o);
  sprite(room, lamp, TX.glow, 0xffc890, 0.5, 2.4, 0.95, 3.66, 0);
  const lampLight = addLight(room, new THREE.PointLight(0xffc890, 34, 0, 2), 34);
  lampLight.position.set(0.95, 3.5, 0); lamp.add(lampLight);

  // такси
  const car = group(Rt, 0.55, 0, -0.45, 0.1);
  const yellow = std(0xffc21a, { roughness: 0.32, metalness: 0.15 }), chrome = std(0xd8dce0, { roughness: 0.25, metalness: 0.85 });
  const glass = std(0x15303a, { roughness: 0.08, metalness: 0.6 }), rubber = std(0x15131a, { roughness: 0.9 });
  mk(car, rbox(1.8, 0.5, 4.3, 0.13), yellow, 0, 0.58, 0);
  mk(car, rbox(1.56, 0.44, 2.1, 0.1), glass, 0, 1.03, -0.3);
  mk(car, rbox(1.6, 0.1, 2.02, 0.05), yellow, 0, 1.28, -0.3);
  for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) mk(car, box(0.07, 0.42, 0.09), yellow, sx * 0.765, 1.04, -0.3 + sz * 0.98);
  mk(car, rbox(1.84, 0.14, 0.16, 0.05), chrome, 0, 0.42, 2.13); mk(car, rbox(1.84, 0.14, 0.16, 0.05), chrome, 0, 0.42, -2.13);
  mk(car, box(0.9, 0.16, 0.04), std(0x2a2630, { roughness: 0.4 }), 0, 0.62, 2.16);
  const wheelGeo = cyl(0.33, 0.33, 0.24, 18), capGeo = cyl(0.17, 0.17, 0.26, 12);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { mk(car, wheelGeo, rubber, sx * 0.82, 0.33, sz * 1.38, { r: [0, 0, PI / 2] }); mk(car, capGeo, chrome, sx * 0.82, 0.33, sz * 1.38, { r: [0, 0, PI / 2] }); }
  const chk = std(0xffffff, { map: texChecker(), roughness: 0.5 });
  mk(car, plane(3.3, 0.17), chk, 0.905, 0.64, 0, { r: TOX, cast: false }); mk(car, plane(3.3, 0.17), chk, -0.905, 0.64, 0, { r: [0, -PI / 2, 0], cast: false });
  const head = glow(room, 0xfff0c8, 3.2, {}, true), tail = glow(room, 0xff3040, 2.2);
  for (const sx of [-1, 1]) { mk(car, box(0.34, 0.15, 0.05), head, sx * 0.62, 0.64, 2.17, o); mk(car, box(0.3, 0.12, 0.05), tail, sx * 0.66, 0.62, -2.17, o); }
  mk(car, rbox(0.66, 0.2, 0.2, 0.05), glow(room, 0xffffff, 1.9, { map: texTaxiSign() }, true), 0, 1.44, -0.3, o);
  const beam = fx(room, new THREE.MeshBasicMaterial({ map: TX.spill, color: 0xfff0c8, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0.4, true);
  mk(car, plane(2.3, 3.0), beam, 0, 0.03, 3.67, { r: [PI / 2, 0, 0], cast: false, recv: false });
  const headLight = addLight(room, new THREE.PointLight(0xfff0c8, 12, 0, 2), 12);
  headLight.position.set(0, 0.7, 3.2); car.add(headLight);

  // пассажир с чемоданом и мятная метка заказа
  const pax = group(Rt, ix + 1.3, 0.14, 1.2, 0.9);
  const skin = std(0xd9a07a, { roughness: 0.8 });
  mk(pax, new THREE.CapsuleGeometry(0.2, 0.62, 6, 12), std(0xff6f91, { roughness: 0.8 }), 0, 1.02, 0);
  mk(pax, new THREE.CapsuleGeometry(0.085, 0.55, 4, 8), std(0x2a3a5a, { roughness: 0.8 }), -0.1, 0.38, 0); mk(pax, new THREE.CapsuleGeometry(0.085, 0.55, 4, 8), std(0x2a3a5a, { roughness: 0.8 }), 0.1, 0.38, 0);
  mk(pax, sph(0.17, 14, 10), skin, 0, 1.66, 0);
  mk(pax, sph(0.18, 12, 8), std(0x3a2418, { roughness: 0.9 }), 0, 1.71, -0.03, { s: [1, 0.8, 1] });
  const arm = group(pax, 0.24, 1.36, 0);
  mk(arm, new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), skin, 0.02, 0.3, 0);
  mk(pax, rbox(0.4, 0.5, 0.2, 0.05), std(0x1f8f8a, { roughness: 0.6 }), -0.42, 0.25, 0.05);
  mk(pax, box(0.03, 0.26, 0.03), chrome, -0.42, 0.62, 0.05);
  const mint = '#62eeae';
  const pin = group(Rt, ix + 1.3, 2.5, 1.2);
  const pinMat = glow(room, mint, 2.2);
  mk(pin, sph(0.2, 14, 10), pinMat, 0, 0.16, 0, o);
  mk(pin, new THREE.ConeGeometry(0.15, 0.36, 12), pinMat, 0, -0.14, 0, { r: [PI, 0, 0], cast: false, recv: false });
  const ringMat = glow(room, mint, 1.8, { transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const ring = mk(Rt, new THREE.RingGeometry(0.42, 0.5, 32), ringMat, ix + 1.3, 0.16, 1.2, { r: FLAT, cast: false, recv: false });

  // мятные стрелки маршрута перед машиной
  const chev = new THREE.Shape();
  [[-0.5, 0.22], [0, -0.22], [0.5, 0.22], [0.5, 0.42], [0, -0.02], [-0.5, 0.42]].forEach(([x, y], k) => (k ? chev.lineTo(x, y) : chev.moveTo(x, y)));
  chev.closePath();
  const chevGeo = new THREE.ShapeGeometry(chev);
  const chevs = [0, 1, 2].map((k) => {
    const m = glow(room, mint, 2.0, { transparent: true, opacity: 0.95 });
    mk(Rt, chevGeo, m, 0.78 + k * 0.06, 0.02, 2.25 + k * 0.56, { r: FLAT, cast: false, recv: false });
    return m;
  });

  room.tick.push((t) => {
    crown.rotation.z = Math.sin(t * 0.7) * 0.035; crown.rotation.x = Math.cos(t * 0.53) * 0.03;
    arm.rotation.z = -0.5 + Math.sin(t * 5.2) * 0.32; // машет таксисту
    pin.position.y = 2.5 + Math.sin(t * 2.4) * 0.09; pin.rotation.y = t * 1.2;
    const pulse = 1 + (Math.sin(t * 2.4) * 0.5 + 0.5) * 0.3; ring.scale.set(pulse, pulse, 1); ringMat.userData.f = 1.25 - (pulse - 1) * 2.2;
    chevs.forEach((m, k) => { m.userData.f = 0.3 + 0.7 * Math.max(0, Math.sin(t * 3.2 - k * 1.05)); });
    signMat.userData.f = 0.93 + 0.07 * Math.sin(t * 9) + (flick(t, 3) > 0.92 ? -0.25 : 0);
    car.position.y = Math.sin(t * 11) * 0.004; // мотор работает
  });
  return room;
}

/* ---------- за углом: набережная Неон-Бэй (PALM RUSH) ---------- */
const BAY_PINK = '#ff5cab';
function texBayRoad() { // 6,6 × 10 м, 80 пикселей на метр; верх холста — у задней стены, правый край — вода за парапетом
  const [c, g] = cv(528, 800);
  g.fillStyle = '#34243e'; g.fillRect(0, 0, 528, 800);
  speck(g, 0, 0, 528, 800, 2600, '#ffffff', 0.02, 0.07, 1, 2);
  speck(g, 0, 0, 528, 800, 1800, '#000000', 0.05, 0.16, 1, 3);
  const px = (x) => (x + SWD / 2) * 80, pz = (z) => (z + D / 2) * 80;
  // розовая рамка: место розового купе
  g.strokeStyle = BAY_PINK; g.lineWidth = 8;
  g.strokeRect(px(-0.72), pz(-0.52), px(1.5) - px(-0.72), pz(4.2) - pz(-0.52));
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(px(-1.1), 0, 22, 800); // тень у бордюра
  // вода за парапетом: закат отражается дорожкой
  const sea = g.createLinearGradient(px(2.45), 0, 528, 0);
  sea.addColorStop(0, '#1b8f9c'); sea.addColorStop(1, '#144a6e');
  g.fillStyle = sea; g.fillRect(px(2.45), 0, 528 - px(2.45), 800);
  for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(255,${R(150, 215) | 0},${R(150, 190) | 0},${R(0.25, 0.6)})`; g.fillRect(px(2.5) + R(0, 46), R(4, 792), R(8, 22), 2); }
  return T(c);
}
function texBayMural() { // панно на торце набережной: мост через залив и огни Неон-Бэй
  const [c, g] = cv(864, 560);
  const sky = g.createLinearGradient(0, 0, 0, 392);
  sky.addColorStop(0, '#1c1446'); sky.addColorStop(0.42, '#6a2c92'); sky.addColorStop(0.78, '#ff5c9c'); sky.addColorStop(1, '#ffb878');
  g.fillStyle = sky; g.fillRect(0, 0, 864, 560);
  g.fillStyle = 'rgba(255,255,255,.75)'; for (let k = 0; k < 46; k++) { const s = R(1, 2.6); g.fillRect(R(0, 864), R(0, 170), s, s); }
  g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(300, 392, 96, PI, 0); g.fill(); // солнце уходит за мост
  const sea = g.createLinearGradient(0, 392, 0, 560);
  sea.addColorStop(0, '#2aa0a6'); sea.addColorStop(1, '#16305a');
  g.fillStyle = sea; g.fillRect(0, 392, 864, 168);
  g.fillStyle = 'rgba(255,215,160,.55)'; for (let k = 0; k < 8; k++) g.fillRect(300 - 100 + k * 9, 406 + k * 18, 200 - k * 18, 5);
  // город: дома с огнями по обоим берегам
  const night = '#22123e';
  for (const [x0, x1] of [[0, 250], [640, 864]]) {
    let x = x0;
    while (x < x1) {
      const w = R(34, 62), h = R(60, 190), top = 392 - h;
      g.fillStyle = night; g.fillRect(x, top, w, h + 6);
      g.fillStyle = 'rgba(255,208,138,.9)';
      for (let wy = top + 10; wy < 380; wy += 15) for (let wx = x + 7; wx < x + w - 8; wx += 12) if (rnd() < 0.55) g.fillRect(wx, wy, 5, 7);
      x += w + R(2, 9);
    }
  }
  // белый арочный мост через залив
  g.strokeStyle = '#fff3e2'; g.lineCap = 'round';
  g.lineWidth = 9; g.beginPath(); g.moveTo(170, 396); g.lineTo(720, 396); g.stroke();
  g.lineWidth = 7; g.beginPath(); g.moveTo(232, 396); g.quadraticCurveTo(445, 196, 658, 396); g.stroke();
  g.lineWidth = 2.5;
  for (let k = 1; k < 12; k++) { const u = k / 12, x = 232 + 426 * u, y = 396 - 4 * 100 * u * (1 - u); g.beginPath(); g.moveTo(x, 396); g.lineTo(x, y); g.stroke(); }
  g.fillStyle = '#fff3e2'; for (const x of [232, 658]) g.fillRect(x - 7, 396, 14, 44);
  // пальмы на переднем плане
  g.strokeStyle = '#150c2c'; g.fillStyle = '#150c2c';
  for (const [x, h, lean] of [[92, 330, 30], [786, 300, -34]]) {
    g.lineWidth = 13; g.beginPath(); g.moveTo(x, 560); g.quadraticCurveTo(x + lean, 560 - h * 0.5, x + lean * 1.6, 560 - h); g.stroke();
    const tx = x + lean * 1.6, ty = 560 - h;
    g.lineWidth = 9;
    for (let k = 0; k < 7; k++) { const a = -PI + k * PI / 6; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * 60, ty + Math.sin(a) * 60 - 22, tx + Math.cos(a) * 104, ty + Math.sin(a) * 52 + 30); g.stroke(); }
  }
  g.fillStyle = '#fff0d6'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  fitFont(g, 'НЕОН-БЭЙ · 1986', 'italic 800', '"Fira Sans", "Golos Text", sans-serif', 78, 560);
  g.shadowColor = 'rgba(255,60,150,.9)'; g.shadowBlur = 16; g.fillText('НЕОН-БЭЙ · 1986', 432, 104); g.shadowBlur = 0;
  return T(c);
}
function texRushNeon() { // вывеска как на заставке игры: «Palm» письменными розовыми буквами поверх жирного «RUSH»
  const [c, g] = cv(768, 448);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.textBaseline = 'alphabetic';
  g.textAlign = 'center';
  fitFont(g, 'RUSH', 'italic 800', '"Fira Sans", "Golos Text", sans-serif', 250, 700);
  g.shadowColor = '#ff4fa3'; g.shadowBlur = 30; g.strokeStyle = '#ff4fa3'; g.lineWidth = 15; g.strokeText('RUSH', 392, 408); g.strokeText('RUSH', 392, 408);
  g.shadowBlur = 0; g.strokeStyle = '#fff0e0'; g.lineWidth = 6; g.strokeText('RUSH', 392, 408);
  g.textAlign = 'left';
  g.font = '400 178px Pacifico, "Fira Sans", cursive';
  g.shadowColor = '#ff2f92'; g.shadowBlur = 26; g.fillStyle = '#ff3f9e'; g.fillText('Palm', 44, 190); g.fillText('Palm', 44, 190);
  g.shadowBlur = 0; g.strokeStyle = '#ffc4e2'; g.lineWidth = 3; g.strokeText('Palm', 44, 190);
  return T(c);
}
function texArch(door) { // светящаяся арка отеля: дверь или окно в синей раме
  const [c, g] = cv(256, 400);
  const arch = (x, y, w, h) => { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, PI, 0); g.lineTo(x + w, y + h); g.closePath(); };
  arch(8, 8, 240, 384); g.fillStyle = '#1f5fae'; g.fill();
  arch(30, 30, 196, 362);
  const gr = g.createLinearGradient(0, 30, 0, 392);
  gr.addColorStop(0, '#ffe7ac'); gr.addColorStop(1, door ? '#ff9a58' : '#ffb46a');
  g.fillStyle = gr; g.fill();
  g.fillStyle = '#1f5fae';
  if (door) { g.fillRect(122, 128, 12, 264); g.fillRect(30, 128, 196, 12); g.fillStyle = 'rgba(120,50,60,.5)'; g.fillRect(52, 250, 54, 142); } // створки и швейцар за стеклом
  else { g.fillRect(122, 30, 12, 362); g.fillRect(30, 128, 196, 10); g.fillRect(30, 262, 196, 10); }
  return T(c);
}
function texSeaGlint() {
  const [c, g] = cv(64, 256);
  g.clearRect(0, 0, 64, 256);
  for (let k = 0; k < 16; k++) { g.fillStyle = `rgba(255,255,255,${R(0.35, 0.9)})`; g.fillRect(R(2, 44), R(0, 250), R(8, 18), 2); }
  return T(c);
}
function texDollar() {
  const [c, g] = cv(64, 64);
  g.fillStyle = '#62f0b4'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'italic 800 58px "Fira Sans", "Golos Text", sans-serif'; g.fillText('$', 32, 35);
  return T(c);
}
// тело машины по боковому силуэту: точки (вдоль машины, высота) → форма шириной width
function carBody(profile, width, bevel = 0.035) {
  const s = new THREE.Shape();
  profile.forEach(([z, y], k) => (k ? s.lineTo(z, y) : s.moveTo(z, y)));
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2 });
  geo.translate(0, 0, -(width - bevel * 2) / 2);
  geo.rotateY(-PI / 2); // силуэт лежал в плоскости x–y: теперь длина идёт вдоль z, ширина — вдоль x
  return geo;
}
function palmTree(parent, x, y, z, n = 7, lean = -0.07) {
  const palm = group(parent, x, y, z);
  mk(palm, cyl(0.5, 0.5, 0.05, 16), std(0x3a2a22, { roughness: 1 }), 0, 0.03, 0, { cast: false });
  const bark = std(0x8a5f42, { roughness: 0.9 });
  let tx = 0, ty = 0;
  for (let k = 0; k < n; k++) { mk(palm, cyl(0.15 - k * 0.012, 0.17 - k * 0.012, 0.66, 8), bark, tx, ty + 0.33, 0, { r: [0, 0, lean * k] }); tx += -lean / 0.07 * 0.045 * k; ty += 0.62; }
  const crown = group(palm, tx, ty + 0.06, 0);
  const leafMat = std(0x2f9a56, { roughness: 0.7, emissive: 0x06220f });
  const leafA = new THREE.CylinderGeometry(0.3, 0.2, 1.15, 4); leafA.scale(0.1, 1, 1); leafA.translate(0, 0.575, 0);
  const leafB = new THREE.ConeGeometry(0.3, 1.45, 4); leafB.scale(0.1, 1, 1); leafB.translate(0, 0.725, 0);
  for (let k = 0; k < 10; k++) {
    const g2 = group(crown, 0, 0, 0, k * PI * 2 / 10 + 0.2);
    const a = group(g2, 0, 0, 0); a.rotation.z = -(0.62 + (k % 3) * 0.2);
    mk(a, leafA, leafMat);
    const b2 = group(a, 0, 1.13, 0); b2.rotation.z = -(0.75 + (k % 2) * 0.25);
    mk(b2, leafB, leafMat);
  }
  mk(crown, sph(0.2, 10, 8), std(0x6a4a30, { roughness: 0.9 }), 0, -0.02, 0);
  return crown;
}

function buildBay(i) {
  const w = SWD, ix = -w / 2 + TW;
  const room = makeRoom(i, std(0xffffff, { map: texBayRoad(), roughness: 0.6, metalness: 0.08 }), w, D);
  const Rt = room.root;
  const o = { cast: false, recv: false };
  const TOX = [0, PI / 2, 0]; // плоскость лицом к +x — на левую стену

  // стены: фасад отеля слева и торец набережной с панно
  const red = texPlaster('#d3604e'); red.repeat.set(0.4, 0.4);
  const face = std(0xffffff, { map: red, roughness: 0.9 }), dark = std(0x241a26, { roughness: 0.6 });
  const ex = (s) => new THREE.ExtrudeGeometry(s, { depth: TW, bevelEnabled: false });
  mk(Rt, ex(rectShape(w, H)), [face, dark], -w / 2, 0, -D / 2);
  mk(Rt, ex(rectShape(D - TW, H)), [face, dark], -w / 2, 0, D / 2, { r: TOX });
  mk(Rt, box(w + 0.04, 0.12, TW + 0.06), dark, 0, H + 0.06, -D / 2 + TW / 2);
  mk(Rt, box(TW + 0.06, 0.12, D - TW + 0.02), dark, -w / 2 + TW / 2, H + 0.06, TW / 2 + 0.01);
  const cream = std(0xf6e4cc, { roughness: 0.7 }), blue = std(0x1f5fae, { roughness: 0.5 });
  mk(Rt, box(0.14, 0.16, D - TW), cream, ix + 0.07, 4.98, TW / 2);
  mk(Rt, box(0.1, 0.5, D - TW), std(0x7a3340, { roughness: 0.8 }), ix + 0.05, 0.39, TW / 2);
  const led = glow(room, GAMES[i].color, 2.4);
  mk(Rt, box(w - TW, 0.04, 0.04), led, TW / 2, H + 0.14, IZ - 0.02, o);
  mk(Rt, box(0.04, 0.04, D - TW), led, ix - 0.02, H + 0.14, TW / 2, o);

  // тротуар у отеля, бордюр; справа — приподнятая кромка набережной с парапетом, за ней вода
  const pav = texPaving(); pav.repeat.set(2, 10);
  mk(Rt, box(1.9, 0.14, D - TW), std(0xffffff, { map: pav, roughness: 0.85 }), ix + 0.95, 0.07, TW / 2);
  mk(Rt, box(0.12, 0.17, D - TW), std(0xf0d8c0, { roughness: 0.7 }), ix + 1.9, 0.085, TW / 2);
  const stone = std(0xe9d3bb, { roughness: 0.8 });
  mk(Rt, box(0.7, 0.14, D - TW), stone, 2.1, 0.07, TW / 2);
  mk(Rt, box(0.12, 0.07, D - TW - 0.1), cream, 2.36, 0.62, TW / 2);
  mk(Rt, box(0.07, 0.05, D - TW - 0.1), cream, 2.36, 0.36, TW / 2);
  for (let z = IZ + 0.28; z < D / 2; z += 0.86) mk(Rt, box(0.1, 0.46, 0.1), cream, 2.36, 0.37, z);
  const glint = texSeaGlint(); glint.repeat.set(1, 3);
  const seaMat = glow(room, 0xffd9c0, 0.9, { map: glint, transparent: true, depthWrite: false });
  mk(Rt, plane(0.82, D - TW), seaMat, 2.87, 0.006, TW / 2, { r: FLAT, cast: false, recv: false });

  // панно на торце
  const mural = glow(room, 0xffffff, 0.82, { map: texBayMural() });
  mk(Rt, plane(5.4, 3.5), mural, TW / 2, 2.75, IZ + 0.04, o);
  mk(Rt, box(5.7, 0.12, 0.1), cream, TW / 2, 4.56, IZ + 0.06); mk(Rt, box(5.7, 0.12, 0.1), cream, TW / 2, 0.94, IZ + 0.06);
  mk(Rt, box(0.12, 3.74, 0.1), cream, TW / 2 - 2.79, 2.75, IZ + 0.06); mk(Rt, box(0.12, 3.74, 0.1), cream, TW / 2 + 2.79, 2.75, IZ + 0.06);
  if (!LOW) { const muralLight = addLight(room, new THREE.PointLight(0xff6aa8, 14, 0, 2), 14); muralLight.position.set(0.4, 3.0, IZ + 1.6); Rt.add(muralLight); }

  // фасад отеля: арка входа под козырьком, два арочных окна, неоновая вывеска
  const archDoor = glow(room, 0xffffff, 1.15, { map: texArch(true), transparent: true, alphaTest: 0.5 });
  mk(Rt, plane(1.6, 2.5), archDoor, ix + 0.03, 1.39, 2.2, { r: TOX, cast: false, recv: false });
  const archWin = glow(room, 0xffffff, 1.0, { map: texArch(false), transparent: true, alphaTest: 0.5 });
  for (const z of [-0.55, -2.35]) mk(Rt, plane(1.05, 1.64), archWin, ix + 0.03, 2.05, z, { r: TOX, cast: false, recv: false });
  mk(Rt, box(0.9, 0.1, 2.3), cream, ix + 0.45, 2.82, 2.2);
  mk(Rt, box(0.05, 0.05, 2.3), glow(room, BAY_PINK, 2.2), ix + 0.9, 2.78, 2.2, o);
  for (const z of [-0.55, -2.35]) mk(Rt, box(0.3, 0.07, 1.25), blue, ix + 0.15, 1.2, z); // подоконники-балкончики
  const signMat = glow(room, 0xffffff, 1.9, { map: texRushNeon(), transparent: true, alphaTest: 0.05, depthWrite: false }, true);
  mk(Rt, plane(3.5, 2.04), signMat, ix + 0.05, 3.96, -1.3, { r: TOX, cast: false, recv: false });
  sprite(room, Rt, TX.glow, 0xff4fa3, 0.26, [5.0, 3.4], ix + 0.4, 3.9, -1.3);
  const signLight = addLight(room, new THREE.PointLight(0xff4fa3, 18, 0, 2), 18);
  signLight.position.set(ix + 1.2, 3.6, -1.3); Rt.add(signLight);
  // свет из-под козырька на тротуар и купе
  mk(Rt, box(0.7, 0.03, 2.0), glow(room, 0xffd9a0, 1.05), ix + 0.45, 2.755, 2.2, o);
  const doorLight = addLight(room, new THREE.PointLight(0xffc890, 17, 0, 2), 17);
  doorLight.position.set(ix + 1.25, 2.55, 2.3); Rt.add(doorLight);

  // пальма у отеля
  const crown = palmTree(Rt, ix + 0.85, 0.14, -3.55);

  // розовое купе: клин 80-х с жалюзи на заднем стекле и поднятыми фарами
  const chrome = std(0xe6e9ee, { roughness: 0.25, metalness: 0.85 }), rubber = std(0x15131a, { roughness: 0.9 });
  const glass = std(0x1b2a40, { roughness: 0.08, metalness: 0.6 }), trim = std(0x1c1820, { roughness: 0.5 });
  const car = group(Rt, 0.39, 0, 1.78, 0.07);
  const pink = std(0xf02a80, { roughness: 0.45, metalness: 0.1, emissive: 0x30040f });
  mk(car, carBody([[-2.1, 0.3], [2.1, 0.3], [2.12, 0.52], [1.2, 0.66], [0.72, 0.72], [0.02, 1.06], [-0.72, 1.07], [-1.5, 0.82], [-2.08, 0.78], [-2.12, 0.5]], 1.78), pink);
  mk(car, carBody([[0.6, 0.76], [0.03, 1.02], [-0.7, 1.03], [-1.28, 0.84], [-1.28, 0.76]], 1.8, 0), glass);
  mk(car, rbox(1.84, 0.1, 4.22, 0.03), trim, 0, 0.3, 0);
  mk(car, box(1.52, 0.02, 0.74), glass, 0, 0.904, 0.377, { r: [0.452, 0, 0] });
  const rear = group(car, 0, 0.96, -1.115); rear.rotation.x = -0.31;
  mk(rear, box(1.46, 0.02, 0.78), glass);
  for (const z of [-0.27, -0.09, 0.09, 0.27]) mk(rear, box(1.5, 0.035, 0.08), trim, 0, 0.03, z);
  mk(car, box(1.66, 0.04, 0.3), pink, 0, 0.9, -1.93); for (const sx of [-1, 1]) mk(car, box(0.06, 0.1, 0.2), pink, sx * 0.7, 0.84, -1.93);
  for (const sx of [-1, 1]) mk(car, box(0.02, 0.1, 0.5), trim, sx * 0.895, 0.55, -0.95);
  const wheelGeo = cyl(0.33, 0.33, 0.26, 18), capGeo = cyl(0.19, 0.19, 0.28, 12);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { mk(car, wheelGeo, rubber, sx * 0.82, 0.33, sz * 1.32, { r: [0, 0, PI / 2] }); mk(car, capGeo, chrome, sx * 0.82, 0.33, sz * 1.32, { r: [0, 0, PI / 2] }); }
  const head = glow(room, 0xfff0c8, 3.2, {}, true), tail = glow(room, 0xff3040, 2.3);
  for (const sx of [-1, 1]) mk(car, rbox(0.36, 0.11, 0.2, 0.03), head, sx * 0.55, 0.615, 1.93, o);
  mk(car, box(1.5, 0.1, 0.05), tail, 0, 0.64, -2.14, o);
  const beam = fx(room, new THREE.MeshBasicMaterial({ map: TX.spill, color: 0xfff0c8, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0.36, true);
  mk(car, plane(2.3, 1.7), beam, 0, 0.03, 2.98, { r: [PI / 2, 0, 0], cast: false, recv: false });

  // патрульная машина подпирает сзади: мигалка переливается красным и синим
  const cop = group(Rt, 0.46, 0, -2.52, -0.2); cop.scale.setScalar(0.93);
  const white = std(0xdde2ea, { roughness: 0.5, metalness: 0.1 }), navy = std(0x24345e, { roughness: 0.4, metalness: 0.1 });
  mk(cop, rbox(1.8, 0.5, 4.3, 0.13), white, 0, 0.58, 0);
  mk(cop, rbox(1.56, 0.44, 2.1, 0.1), glass, 0, 1.03, -0.3);
  mk(cop, rbox(1.6, 0.1, 2.02, 0.05), white, 0, 1.28, -0.3);
  for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) mk(cop, box(0.07, 0.42, 0.09), white, sx * 0.765, 1.04, -0.3 + sz * 0.98);
  mk(cop, plane(2.0, 0.36), navy, 0.905, 0.6, -0.3, { r: TOX, cast: false }); mk(cop, plane(2.0, 0.36), navy, -0.905, 0.6, -0.3, { r: [0, -PI / 2, 0], cast: false });
  mk(cop, box(1.5, 0.02, 0.9), navy, 0, 0.835, 1.5);
  mk(cop, rbox(1.84, 0.14, 0.16, 0.05), trim, 0, 0.42, 2.13); mk(cop, rbox(1.84, 0.14, 0.16, 0.05), trim, 0, 0.42, -2.13);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { mk(cop, wheelGeo, rubber, sx * 0.82, 0.33, sz * 1.38, { r: [0, 0, PI / 2] }); mk(cop, capGeo, chrome, sx * 0.82, 0.33, sz * 1.38, { r: [0, 0, PI / 2] }); }
  const copHead = glow(room, 0xfff0c8, 2.2), copTail = glow(room, 0xff3040, 1.6);
  for (const sx of [-1, 1]) { mk(cop, box(0.34, 0.15, 0.05), copHead, sx * 0.62, 0.64, 2.17, o); mk(cop, box(0.3, 0.12, 0.05), copTail, sx * 0.66, 0.62, -2.17, o); }
  mk(cop, rbox(1.26, 0.07, 0.3, 0.03), trim, 0, 1.365, -0.3);
  const flashR = glow(room, 0xff2038, 2.3), flashB = glow(room, 0x2a66ff, 2.3);
  mk(cop, rbox(0.52, 0.13, 0.26, 0.05), flashR, -0.33, 1.455, -0.3, o); mk(cop, rbox(0.52, 0.13, 0.26, 0.05), flashB, 0.33, 1.455, -0.3, o);
  const flashSprR = sprite(room, cop, TX.glow, 0xff2038, 0.34, 1.5, -0.33, 1.5, -0.3), flashSprB = sprite(room, cop, TX.glow, 0x2a66ff, 0.34, 1.5, 0.33, 1.5, -0.3);
  const flashLight = addLight(room, new THREE.PointLight(0xff2038, 12, 0, 2), 12);
  flashLight.position.set(0, 1.9, -0.3); cop.add(flashLight);
  const cRed = new THREE.Color(0xff2038), cBlue = new THREE.Color(0x2a66ff);

  // Рико у своего купе: бирюзовая рубашка, тёмные очки, сумка с добычей; подбрасывает ключи
  const rico = group(Rt, ix + 1.36, 0.14, 2.75, 1.25);
  const skin = std(0xc98e68, { roughness: 0.8 }), hair = std(0x241812, { roughness: 0.9 }), jeans = std(0x26335c, { roughness: 0.8 });
  mk(rico, new THREE.CapsuleGeometry(0.2, 0.62, 6, 12), std(0x1fc4b6, { roughness: 0.75 }), 0, 1.02, 0);
  mk(rico, new THREE.CapsuleGeometry(0.085, 0.55, 4, 8), jeans, -0.1, 0.38, 0); mk(rico, new THREE.CapsuleGeometry(0.085, 0.55, 4, 8), jeans, 0.1, 0.38, 0);
  for (const sx of [-1, 1]) mk(rico, rbox(0.13, 0.08, 0.26, 0.03), std(0xf4f0ea, { roughness: 0.6 }), sx * 0.1, 0.04, 0.04);
  mk(rico, sph(0.17, 14, 10), skin, 0, 1.66, 0);
  mk(rico, sph(0.18, 12, 8), hair, 0, 1.71, -0.03, { s: [1, 0.8, 1] });
  mk(rico, sph(0.135, 10, 8), hair, 0, 1.6, 0.045, { s: [1, 0.72, 0.9] });
  mk(rico, box(0.27, 0.055, 0.05), trim, 0, 1.685, 0.15);
  const arm = group(rico, 0.24, 1.36, 0);
  mk(arm, new THREE.CapsuleGeometry(0.06, 0.5, 4, 8), skin, 0.02, 0.3, 0);
  const keys = mk(rico, sph(0.05, 10, 8), glow(room, 0xffd84a, 2.4), 0.5, 1.9, 0.05, o);
  mk(rico, rbox(0.62, 0.3, 0.32, 0.09), std(0x2c3a34, { roughness: 0.85 }), -0.5, 0.15, 0.12);
  mk(rico, plane(0.2, 0.2), glow(room, 0xffffff, 1.7, { map: texDollar(), transparent: true, alphaTest: 0.2 }), -0.5, 0.17, 0.285, o);
  for (const [x, a] of [[-0.62, 0.3], [-0.44, -0.2]]) mk(rico, box(0.16, 0.02, 0.09), glow(room, 0x62f0b4, 1.3), x, 0.31, 0.1, { r: [0, a, 0.12], cast: false, recv: false });

  // розыск: пять звёзд над купе, три горят
  const starShape = new THREE.Shape();
  for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.1 : 0.24, a = PI / 2 + k * PI / 5; if (k) starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r); else starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.05, bevelEnabled: false }); starGeo.translate(0, 0, -0.025);
  const wanted = group(Rt, 0.39, 2.72, 1.6); wanted.scale.setScalar(1.15);
  const stars = [0, 1, 2, 3, 4].map((k) => {
    const m = k < 3 ? glow(room, 0xffd84a, 2.6, {}, true) : glow(room, 0x6c5a80, 0.6);
    mk(wanted, starGeo, m, (k - 2) * 0.56, 0, 0, o);
    return m;
  });

  // розовые стрелки маршрута перед купе
  const chev = new THREE.Shape();
  [[-0.5, 0.22], [0, -0.22], [0.5, 0.22], [0.5, 0.42], [0, -0.02], [-0.5, 0.42]].forEach(([x, y], k) => (k ? chev.lineTo(x, y) : chev.moveTo(x, y)));
  chev.closePath();
  const chevGeo = new THREE.ShapeGeometry(chev);
  const chevs = [0, 1].map((k) => {
    const m = glow(room, BAY_PINK, 2.0, { transparent: true, opacity: 0.95 });
    mk(Rt, chevGeo, m, 0.52 + k * 0.04, 0.02, 4.34 + k * 0.42, { r: FLAT, s: 0.8, cast: false, recv: false });
    return m;
  });

  room.tick.push((t, dt) => {
    crown.rotation.z = Math.sin(t * 0.7) * 0.035; crown.rotation.x = Math.cos(t * 0.53) * 0.03;
    signMat.userData.f = 0.93 + 0.07 * Math.sin(t * 9) + (flick(t, 5) > 0.93 ? -0.25 : 0);
    // мигалка: плавный перелив, без вспышек
    const s = Math.sin(t * 3.6), r = Math.max(0, s), b = Math.max(0, -s);
    flashR.userData.f = 0.12 + 0.88 * r; flashB.userData.f = 0.12 + 0.88 * b;
    flashSprR.material.userData.f = r; flashSprB.material.userData.f = b;
    flashLight.color.copy(cBlue).lerp(cRed, s * 0.5 + 0.5); flashLight.userData.f = 0.35 + 0.65 * Math.abs(s);
    stars.forEach((m, k) => { if (k < 3) m.userData.f = 0.78 + 0.22 * Math.sin(t * 3.2 - k * 0.9); });
    wanted.quaternion.copy(camera.quaternion); wanted.position.y = 2.72 + Math.sin(t * 2.1) * 0.06;
    chevs.forEach((m, k) => { m.userData.f = 0.3 + 0.7 * Math.max(0, Math.sin(t * 3.2 - k * 1.2)); });
    const toss = Math.abs(Math.sin(t * 2.6)); keys.position.y = 1.78 + toss * 0.42; arm.rotation.z = -0.95 - toss * 0.25;
    glint.offset.y = (glint.offset.y + dt * 0.035) % 1;
    car.position.y = Math.sin(t * 12) * 0.004; cop.position.y = Math.sin(t * 10 + 1) * 0.004; // моторы работают
  });
  return room;
}

/* ============================== камера и раскладка ============================== */
function placeCam(c, target, dist, az, el) {
  c.position.set(target.x + dist * Math.cos(el) * Math.sin(az), target.y + dist * Math.sin(el), target.z + dist * Math.cos(el) * Math.cos(az));
  c.lookAt(target);
}
const fitCam = new THREE.PerspectiveCamera();
function fitView(boxes, rect, az, el) {
  const w = innerWidth, h = innerHeight;
  const n = { x0: rect.x0 / w * 2 - 1, x1: rect.x1 / w * 2 - 1, y0: 1 - rect.y1 / h * 2, y1: 1 - rect.y0 / h * 2 };
  fitCam.fov = camera.fov; fitCam.aspect = w / h; fitCam.near = 0.5; fitCam.far = 1000; fitCam.updateProjectionMatrix();
  const corners = [];
  const all = new THREE.Box3();
  boxes.forEach((b) => {
    all.union(b);
    for (let k = 0; k < 8; k++) corners.push(new THREE.Vector3(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z));
  });
  const target = all.getCenter(new THREE.Vector3());
  let dist = all.getSize(new THREE.Vector3()).length() * 1.6;
  const v = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  for (let it = 0; it < 7; it++) {
    placeCam(fitCam, target, dist, az, el);
    fitCam.updateMatrixWorld();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const c of corners) { v.copy(c).project(fitCam); minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y); }
    const s = Math.max((maxX - minX) / (n.x1 - n.x0), (maxY - minY) / (n.y1 - n.y0));
    const halfH = dist * Math.tan(THREE.MathUtils.degToRad(fitCam.fov / 2)), halfW = halfH * fitCam.aspect;
    right.setFromMatrixColumn(fitCam.matrixWorld, 0); up.setFromMatrixColumn(fitCam.matrixWorld, 1);
    target.addScaledVector(right, ((minX + maxX) / 2 - (n.x0 + n.x1) / 2) * halfW).addScaledVector(up, ((minY + maxY) / 2 - (n.y0 + n.y1) / 2) * halfH);
    dist *= s;
  }
  return { target, dist };
}
function roomBox(r, labelSpace = 0) {
  const b = r.box.clone();
  b.min.y -= labelSpace;
  b.translate(r.group.position);
  return b;
}
function layout() {
  portrait = innerWidth / innerHeight < 0.85;
  const right = new THREE.Vector3(Math.cos(BASE_AZ), 0, -Math.sin(BASE_AZ));
  const fwd = new THREE.Vector3(-Math.sin(BASE_AZ), 0, -Math.cos(BASE_AZ));
  // на узком экране комнаты стоят «этажами» поперёк взгляда камеры — все одного размера
  const upv = new THREE.Vector3(-Math.sin(BASE_EL) * Math.sin(BASE_AZ), Math.cos(BASE_EL), -Math.sin(BASE_EL) * Math.cos(BASE_AZ));
  // на узком экране две улицы стоят рядом на нижнем этаже; расстояние между ними — чтобы их подписи (около 140 px) не слиплись
  const pxPerM = (innerHeight - 166) / ((FLOORS - 1) * FLOOR + 17.4);
  const sideGap = SIDES.length > 1 ? clamp(140 / pxPerM, 13.6, 30) : 0;
  rooms.forEach((r, i) => {
    const k = i - (NR - 1) / 2;
    const sx = r.g.left ? -1 : 1; // набережная PALM RUSH — слева, такси — справа
    if (portrait) {
      if (r.g.side) r.group.position.copy(right).multiplyScalar(sx * sideGap / 2);
      else r.group.position.copy(upv).multiplyScalar((FLOORS - 1 - i) * FLOOR);
    }
    else if (r.g.side) r.group.position.copy(right).multiplyScalar(sx * ((NR - 1) / 2 * 15.6 + 13.8)).addScaledVector(fwd, -3.6); // улицы — по бокам от комнат и ближе к зрителю
    else r.group.position.copy(right).multiplyScalar(k * 15.6).addScaledVector(fwd, k === 0 ? 5 : -1.2); // средняя комната чуть дальше — «галочка»
  });
  const E = portrait ? 46 : SIDES.length > 1 ? 39 : 32;
  body.classList.toggle('portrait', portrait);
  measureTags();
  const c = new THREE.Vector3();
  rooms.forEach((r) => c.add(r.group.position));
  c.divideScalar(rooms.length);
  sun.target.position.copy(c);
  sun.position.copy(c).add(new THREE.Vector3(14, 26, 20));
  Object.assign(sun.shadow.camera, { left: -E, right: E, top: E, bottom: -E, near: 1, far: 110 });
  sun.shadow.camera.updateProjectionMatrix();
}
function overviewRect() {
  const w = innerWidth, h = innerHeight, narrow = w <= 760;
  return portrait ? { x0: 12, x1: w - 12, y0: 78, y1: h - 88 } : { x0: 30, x1: w - 30, y0: narrow ? 74 : 96, y1: h - (narrow ? 74 : 54) };
}
function focusRect() {
  const w = innerWidth, h = innerHeight;
  if (w > 760 && w / h >= 0.85) return { x0: 28, x1: w - 384 - 28 - 28, y0: 92, y1: h - 30 };
  const ph = Math.min(ui.panel.offsetHeight || h * 0.5, h * 0.56);
  return { x0: 10, x1: w - 10, y0: 70, y1: h - ph - 20 };
}
function updateGoal(instant = false) {
  if (!state.gl) return;
  let res;
  if (state.focus >= 0) {
    const r = rooms[state.focus];
    goal.az = BASE_AZ + r.g.az; goal.el = BASE_EL - 0.06;
    res = fitView([roomBox(r)], focusRect(), goal.az + user.az, goal.el + user.el);
  } else {
    goal.az = BASE_AZ; goal.el = BASE_EL;
    res = fitView(rooms.map((r) => roomBox(r, portrait ? (FLOORS > 3 ? 5.4 : 2.4) : 2.6)), overviewRect(), goal.az + user.az, goal.el + user.el);
  }
  goal.target.copy(res.target); goal.dist = res.dist;
  if (instant) { cur.target.copy(goal.target); cur.dist = goal.dist; cur.az = goal.az + user.az; cur.el = goal.el + user.el; }
}
function diveInto(i) {
  const r = rooms[i];
  goal.target.copy(r.group.position).add(new THREE.Vector3(0, 1.4, 0));
  goal.dist = 4;
}

/* ============================== указатель ============================== */
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tmpBox = new THREE.Box3();
const hitV = new THREE.Vector3();
const ptr = { x: 0, y: 0, dirty: false, inside: false, mouse: false };
let drag = null;
function pickRoom(cx, cy) {
  ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  let best = -1, bd = Infinity;
  rooms.forEach((r, i) => {
    tmpBox.copy(r.box).applyMatrix4(r.root.matrixWorld);
    const p = ray.ray.intersectBox(tmpBox, hitV);
    if (p) { const d = p.distanceTo(ray.ray.origin); if (d < bd) { bd = d; best = i; } }
  });
  return best;
}
function bindPointer(canvas) {
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, az: user.az, el: user.el, moved: false, id: e.pointerId };
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ничего */ }
  });
  canvas.addEventListener('pointermove', (e) => {
    ptr.x = e.clientX; ptr.y = e.clientY; ptr.dirty = true; ptr.inside = true; ptr.mouse = e.pointerType === 'mouse';
    par.tx = (e.clientX / innerWidth) * 2 - 1; par.ty = (e.clientY / innerHeight) * 2 - 1;
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; body.classList.add('dragging'); }
    if (drag.moved) {
      user.az = clamp(drag.az - dx * 0.005, -0.75, 0.75);
      user.el = clamp(drag.el + dy * 0.004, -0.22, 0.32);
    }
  });
  const end = (e) => {
    if (!drag) return;
    const d = drag; drag = null;
    body.classList.remove('dragging');
    if (d.moved) { updateGoal(); return; }
    if (e.type === 'pointercancel') return;
    const i = pickRoom(e.clientX, e.clientY);
    if (i >= 0) { if (i !== state.focus) focusRoom(i); }
    else if (state.focus >= 0) showOverview();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('pointerleave', () => { ptr.inside = false; state.hover = -1; body.classList.remove('can-click'); par.tx = 0; par.ty = 0; });
  canvas.addEventListener('dblclick', () => { user.az = 0; user.el = 0; updateGoal(); });
}

/* ============================== кадр ============================== */
const clock = new THREE.Clock();
const projV = new THREE.Vector3();
const perf = { acc: 0, n: 0, steps: 0 };
function frame() {
  const raw = Math.min(clock.getDelta(), TEST ? 1 : 0.1);
  const dt = Math.min(raw, TEST ? 0.5 : 0.05) * (reduceMotion ? 0.35 : 1);
  time += dt;
  const ti = time - introT0;

  if (ptr.dirty && ptr.inside && ptr.mouse && !drag) {
    ptr.dirty = false;
    state.hover = pickRoom(ptr.x, ptr.y);
    body.classList.toggle('can-click', state.hover >= 0 && state.hover !== state.focus);
  }
  const hv = state.tagHover >= 0 ? state.tagHover : state.hover;

  rooms.forEach((r, i) => {
    const intro = reduceMotion ? 1 : clamp((ti - 0.15 - i * 0.22) / 1.4);
    const isHot = state.focus < 0 && hv === i;
    r.hover += ((isHot ? 1 : 0) - r.hover) * (1 - Math.exp(-dt * 8));
    let pw = 1;
    if (state.focus >= 0) pw = state.focus === i ? 1 : 0.22;
    else if (hv >= 0) pw = hv === i ? 1 : 0.7;
    r.power += (pw - r.power) * (1 - Math.exp(-dt * 4));
    r.root.position.y = -9 * (1 - easeOut(intro)) + r.hover * 0.35;
    const p = r.power * (0.2 + 0.8 * intro);
    for (const L of r.lights) L.intensity = L.userData.base * L.userData.f * p;
    for (const m of r.glows) m.color.copy(m.userData.c).multiplyScalar(m.userData.s * m.userData.f * (0.25 + 0.75 * p) * (m.userData.hover ? 1 + r.hover * 0.9 : 1));
    for (const m of r.fx) m.opacity = m.userData.base * m.userData.f * (0.3 + 0.7 * p) * (m.userData.hover ? 1 + r.hover * 0.8 : 1);
    const speed = state.focus === i ? 1 : 0.8;
    for (const fn of r.tick) fn(time * speed + i * 3.1, dt * speed);
  });
  globalDust && globalDust(time);

  const k = 1 - Math.exp(-dt * (ti < 3 ? 1.5 : state.entering ? 2.6 : 3.2));
  cur.target.lerp(goal.target, k);
  cur.dist += (goal.dist - cur.dist) * k;
  cur.az += (goal.az + user.az - cur.az) * k;
  cur.el += (goal.el + user.el - cur.el) * k;
  const kp = 1 - Math.exp(-dt * 2.5);
  par.x += (par.tx - par.x) * kp; par.y += (par.ty - par.y) * kp;
  placeCam(camera, cur.target, cur.dist, cur.az + (drag ? 0 : par.x * 0.045), cur.el + (drag ? 0 : par.y * 0.025));
  scene.fog.near = cur.dist * 0.8; scene.fog.far = cur.dist * 2.4;

  if (state.focus < 0) {
    const w = innerWidth, h = innerHeight;
    rooms.forEach((r, i) => {
      projV.copy(r.anchor);
      r.root.localToWorld(projV);
      projV.project(camera);
      const hw = tagW[i] / 2 + 6; // подпись не уходит за край экрана: крайние диорамы стоят у самой кромки
      const x = hw * 2 < w ? clamp((projV.x * 0.5 + 0.5) * w, hw, w - hw) : w / 2, y = (-projV.y * 0.5 + 0.5) * h;
      tagEls[i].style.transform = `translate(${x.toFixed(1)}px, ${(y + 14).toFixed(1)}px) translate(-50%, 0)`;
      tagEls[i].classList.toggle('hot', hv === i);
    });
  }
  composer.render();

  if (!TEST && perf.steps < 3 && time > 2) {
    perf.acc += raw; perf.n++;
    if (perf.n >= 90) {
      const avg = perf.acc / perf.n;
      perf.acc = 0; perf.n = 0;
      if (avg > 1 / 40 && PR > 0.85) { PR = Math.max(0.85, PR * 0.78); applySize(); perf.steps++; } else perf.steps = 3;
    }
  }
}
let globalDust = null;
function applySize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(PR);
  renderer.setSize(w, h, false);
  composer.setPixelRatio(PR);
  composer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

/* ============================== запуск ============================== */
async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  const list = ['800 80px Podkova', '700 30px Podkova', '800 80px Unbounded', '600 34px Unbounded', '700 40px "Golos Text"', '400 30px "Dela Gothic One"', '700 40px "Cormorant SC"', 'italic 800 60px "Fira Sans"'];
  const latin = [['400 80px Pacifico', 'Palm'], ['italic 800 60px "Fira Sans"', 'RUSH$']]; // вывеска PALM RUSH — латиницей
  try {
    await Promise.race([Promise.all([...list.map((f) => document.fonts.load(f, 'АБВ')), ...latin.map(([f, t]) => document.fonts.load(f, t))]), new Promise((r) => setTimeout(r, 3500))]);
  } catch (e) { /* шрифты не обязательны */ }
}

async function start() {
  const probe = document.createElement('canvas');
  if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw new Error('WebGL недоступен');
  await loadFonts();
  const canvas = $('scene');
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  PR = Math.min(window.devicePixelRatio || 1, LOW ? 1.5 : 1.75);
  renderer.setPixelRatio(PR);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07080b);
  scene.fog = new THREE.Fog(0x07080b, 60, 180);
  camera = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 0.5, 500);

  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: renderer.capabilities.isWebGL2 ? (LOW ? 2 : 4) : 0 });
  composer = new EffectComposer(renderer, rt);
  composer.setPixelRatio(PR);
  composer.setSize(innerWidth, innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.72, 0.55, 0.95);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // окружение для отражений: тусклая «комната» с тремя цветными панелями
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x040405);
  const panel = (c, s, x, y, z, w, h, ry = 0, rx = 0) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(s), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  panel(0xfff2e0, 0.9, 0, 8, 0, 9, 9, 0, PI / 2);
  panel(0xf0a64e, 1.4, -9, 2, 0, 6, 4, PI / 2);
  panel(0xff2a44, 1.4, 0, 2, -9, 6, 4, 0);
  panel(0x4fd39b, 1.1, 9, 2, 0, 6, 4, -PI / 2);
  panel(0x8fa6d8, 0.5, 0, 2, 9, 8, 4, PI);
  scene.environment = pmrem.fromScene(env, 0.04).texture;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0x3a4466, 0x0b0a09, 0.65));
  sun = new THREE.DirectionalLight(0xb4c4ea, 0.65);
  sun.castShadow = true;
  sun.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(160, 64), std(0x0a0b0f, { roughness: 0.5, metalness: 0.35 }));
  ground.rotation.x = -PI / 2; ground.position.y = -0.9; ground.receiveShadow = true;
  scene.add(ground);

  TX.glow = texGlow(); TX.flame = texFlame(); TX.smoke = texSmoke(); TX.spill = texSpill(); TX.fadeV = texFadeV();
  buildSaloon(0);
  buildLounge(1);
  buildDungeon(2);
  buildStreet(3);
  buildBay(4);

  // редкая пыль над всем клубом
  {
    const n = LOW ? 120 : 260, pos = new Float32Array(n * 3), base = [];
    for (let k = 0; k < n; k++) base.push([R(-40, 40), R(-0.5, 14), R(-40, 40), R(0.3, 1)]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ map: TX.glow, color: 0x8f9bb5, size: 0.14, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
    pts.frustumCulled = false; scene.add(pts);
    globalDust = (t) => {
      for (let k = 0; k < n; k++) { const b = base[k]; pos[k * 3] = b[0] + Math.sin(t * 0.05 * b[3] + k) * 1.5; pos[k * 3 + 1] = ((b[1] + t * 0.12 * b[3]) % 14.5) - 0.5; pos[k * 3 + 2] = b[2] + Math.cos(t * 0.04 * b[3] + k) * 1.5; }
      geo.attributes.position.needsUpdate = true;
    };
  }

  layout();
  state.gl = true;
  bindPointer(canvas);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measureTags).catch(() => {}); // фирменные шрифты меняют ширину подписей

  const hot = window.claude && window.claude.hot;
  const boot = (data = {}) => {
    const hi = hashIndex();
    const fi = hi >= 0 ? hi : Number.isInteger(data.focus) ? data.focus : -1;
    updateGoal(true);
    cur.dist = goal.dist * 1.55; cur.el = BASE_EL + 0.3; cur.az = BASE_AZ - 0.55;
    if (reduceMotion) updateGoal(true);
    if (fi >= 0) focusRoom(fi);
    renderer.compile(scene, camera);
    introT0 = time;
    renderer.setAnimationLoop(frame);
    requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove('is-loading')));
  };
  if (hot && hot.snapshot) { try { hot.snapshot(() => ({ focus: state.focus })); } catch (e) { /* нет */ } }
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});

  let rz = 0;
  addEventListener('resize', () => {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(() => { applySize(); layout(); updateGoal(); });
  });
}

function fallback(err) {
  if (err) console.warn('Три комнаты: 3D не запустилось —', err.message || err);
  state.gl = false;
  ui.tags.classList.add('static');
  $('hint').style.display = 'none';
  body.classList.remove('is-loading');
  const i = hashIndex();
  if (i >= 0) focusRoom(i);
}

start().catch(fallback);
