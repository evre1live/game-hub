// Проверка сценариев: наведение, клик, клавиши, ссылки, переход в игру, работа в рамке.
// Запуск: npm install && npx playwright install chromium && npm run build && npm test
const { chromium } = require('playwright');
const { setup, launchArgs } = require('./serve');
const results = [];
const ok = (name, cond, extra = '') => { results.push(`${cond ? 'OK  ' : 'FAIL'} ${name}${extra ? ' — ' + extra : ''}`); };
(async () => {
  const b = await chromium.launch({ args: launchArgs });
  const ctx = await b.newContext({ viewport: { width: 1000, height: 625 } });
  const p = await ctx.newPage();
  const ext = [];
  const log = await setup(p, { onExternal: (u) => ext.push(u) });
  await p.addInitScript(() => { window.__hubTest = true; });
  await p.goto('https://hub.test/index.html');
  await p.waitForFunction(() => !document.body.classList.contains('is-loading'), null, { timeout: 90000 });
  await p.waitForTimeout(3500);
  const st = () => p.evaluate(() => ({ cls: document.body.className, hash: location.hash, title: document.querySelector('#p-title')?.textContent, href: document.querySelector('#p-play')?.getAttribute('href'), target: document.querySelector('#p-play')?.getAttribute('target'), hot: [...document.querySelectorAll('.tag')].map((t) => t.classList.contains('hot')), pressed: [...document.querySelectorAll('.sw')].map((s) => s.getAttribute('aria-pressed')) }));
  const tagPos = await p.evaluate(() => [...document.querySelectorAll('.tag')].map((t) => { const r = t.getBoundingClientRect(); return [r.x + r.width / 2, r.y]; }));
  // наведение на среднюю комнату: точка выше её подписи
  const [mx, my] = [tagPos[1][0], tagPos[1][1] - 120];
  await p.mouse.move(mx - 30, my - 30); await p.waitForTimeout(400);
  await p.mouse.move(mx, my); await p.waitForTimeout(2500);
  let s = await st();
  ok('наведение подсвечивает комнату 2', s.cls.includes('can-click') && s.hot[1], JSON.stringify(s.hot) + ' ' + s.cls);
  await p.screenshot({ path: 'shots/hover.png', timeout: 150000 });
  await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(1500);
  s = await st();
  ok('клик по комнате открывает ГРЯЗЬ', s.cls.includes('is-focus') && s.title === 'ГРЯЗЬ' && s.hash === '#gryaz', `${s.title} ${s.hash}`);
  ok('ссылка на игру', s.href === 'https://gryaz.onrender.com/' && !s.target, s.href + ' target=' + s.target);
  ok('кнопка в переключателе отмечена', s.pressed[1] === 'true');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  s = await st(); ok('стрелка вправо → Под Землёй', s.title === 'Под Землёй' && s.hash === '#podzemlei', s.title + ' ' + s.hash);
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  s = await st(); ok('стрелка вправо → ТАКСИ', s.title === 'ТАКСИ' && s.hash === '#taksi' && s.href === 'https://taksi-palma.onrender.com/', s.title + ' ' + s.hash + ' ' + s.href);
  const taxi = await p.evaluate(() => ({ kicker: document.querySelector('.p-kicker')?.textContent, note: document.querySelector('.p-note')?.textContent, count: document.querySelector('#p-count')?.textContent }));
  ok('у такси своя подпись и пометка про сервер', taxi.kicker === 'У входа · стоянка такси' && /не нужен сервер/.test(taxi.note) && taxi.count === '04 / 04', JSON.stringify(taxi));
  ok('такси не «будят»: сервера у него нет', !ext.some((u) => u.includes('taksi-palma')), ext.join(', '));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  s = await st(); ok('по кругу → Дикий Запад', s.title === 'Дикий Запад' && s.href === 'https://dikiy-zapad.onrender.com/', s.title);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  s = await st(); ok('Esc → обзор', !s.cls.includes('is-focus') && s.hash === '', s.cls + ' ' + s.hash);
  await p.keyboard.press('3'); await p.waitForTimeout(800);
  s = await st(); ok('клавиша 3 → Под Землёй', s.title === 'Под Землёй');
  await p.keyboard.press('4'); await p.waitForTimeout(800);
  s = await st(); ok('клавиша 4 → ТАКСИ', s.title === 'ТАКСИ' && s.pressed[3] === 'true', s.title);
  await p.click('#p-back'); await p.waitForTimeout(800);
  s = await st(); ok('«Все комнаты» → обзор', !s.cls.includes('is-focus'));
  await p.waitForTimeout(1500);
  await p.click('.tag >> nth=0'); await p.waitForTimeout(800);
  s = await st(); ok('клик по подписи → Дикий Запад', s.title === 'Дикий Запад');
  await p.click('#p-prev'); await p.waitForTimeout(800);
  s = await st(); ok('кнопка ← по кругу → ТАКСИ', s.title === 'ТАКСИ');
  await p.screenshot({ path: 'shots/taxi.png', timeout: 150000 });
  await p.click('.sw >> nth=1'); await p.waitForTimeout(800);
  s = await st(); ok('переключатель 02 → ГРЯЗЬ', s.title === 'ГРЯЗЬ');
  await p.click('.sw >> nth=1'); await p.waitForTimeout(800);
  s = await st(); ok('повторный клик 02 → обзор', !s.cls.includes('is-focus'));
  // перетаскивание не открывает комнату
  await p.mouse.move(500, 300); await p.mouse.down(); await p.mouse.move(600, 320, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(600);
  s = await st(); ok('перетаскивание не открывает комнату', !s.cls.includes('is-focus'), s.cls);
  // подписи: три комнаты и такси
  const tags = await p.evaluate(() => [...document.querySelectorAll('.tag')].map((t) => t.querySelector('.tag-name').textContent + ' | ' + t.querySelector('.tag-cta').textContent));
  ok('четыре подписи, у такси своя кнопка', tags.length === 4 && tags[3] === 'ТАКСИ | Сесть за руль →' && tags[0].endsWith('Войти в комнату →'), tags.join('; '));
  // клик по самой улице с такси
  await p.waitForTimeout(1200);
  const tp = await p.evaluate(() => { const r = document.querySelectorAll('.tag')[3].getBoundingClientRect(); return [r.x + r.width / 2, r.y - 80]; });
  await p.mouse.click(tp[0], tp[1]); await p.waitForTimeout(1500);
  s = await st(); ok('клик по улице с такси открывает ТАКСИ', s.title === 'ТАКСИ', s.title);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  // глубокая ссылка
  await p.evaluate(() => { location.hash = 'podzemlei'; }); await p.waitForTimeout(800);
  s = await st(); ok('hash #podzemlei открывает комнату', s.title === 'Под Землёй');
  // переход в игру
  await p.click('#p-play');
  await p.waitForTimeout(2500);
  ok('«Играть» ведёт на podzemlei.onrender.com', ext.some((u) => u.startsWith('https://podzemlei.onrender.com/')), ext.join(', '));
  ok('сервер будится заранее', ext.filter((u) => u.includes('onrender.com')).length >= 2, String(ext.length));
  // в рамке (как в артефакте) ссылка открывается в новой вкладке
  const f = await ctx.newPage();
  await setup(f);
  await f.addInitScript(() => { window.__hubTest = true; });
  await f.route('https://frame.test/**', (r) => r.fulfill({ body: '<!doctype html><iframe id="fr" src="https://hub.test/index.html#gryaz" style="width:1000px;height:600px;border:0"></iframe>', contentType: 'text/html' }));
  await f.goto('https://frame.test/');
  const fr = await (await f.waitForSelector('#fr')).contentFrame();
  await fr.waitForFunction(() => !!document.querySelector('#p-play'), null, { timeout: 90000 });
  const tgt = await fr.evaluate(() => document.querySelector('#p-play').getAttribute('target'));
  ok('в рамке ссылка с target=_blank', tgt === '_blank', String(tgt));
  // такси: глубокая ссылка и переход в игру
  const t = await ctx.newPage();
  const ext2 = [];
  await setup(t, { onExternal: (u) => ext2.push(u) });
  await t.addInitScript(() => { window.__hubTest = true; });
  await t.goto('https://hub.test/index.html#taksi');
  await t.waitForFunction(() => !document.body.classList.contains('is-loading') && !!document.querySelector('#p-play'), null, { timeout: 90000 });
  await t.waitForTimeout(2500);
  ok('hash #taksi открывает такси', (await t.evaluate(() => document.querySelector('#p-title').textContent)) === 'ТАКСИ');
  await t.click('#p-play'); await t.waitForTimeout(2500);
  ok('«Играть» ведёт на taksi-palma.onrender.com', ext2.some((u) => u.startsWith('https://taksi-palma.onrender.com/')), ext2.join(', '));
  console.log(results.join('\n'));
  console.log(log.filter((l) => !l.includes('ERR_FAILED')).slice(0, 20).join('\n') || 'no console errors');
  await b.close();
})();
