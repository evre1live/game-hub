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
  ok('у такси своя подпись и пометка про сервер', taxi.kicker === 'У входа · стоянка такси' && /не нужен сервер/.test(taxi.note) && taxi.count === '04 / 05', JSON.stringify(taxi));
  ok('такси не «будят»: сервера у него нет', !ext.some((u) => u.includes('taksi-palma')), ext.join(', '));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  s = await st(); ok('стрелка вправо → PALM RUSH', s.title === 'PALM RUSH' && s.hash === '#palm-rush' && s.href === 'https://palm-rush.onrender.com/', s.title + ' ' + s.hash + ' ' + s.href);
  const rush = await p.evaluate(() => ({ kicker: document.querySelector('.p-kicker')?.textContent, note: document.querySelector('.p-note')?.textContent, count: document.querySelector('#p-count')?.textContent }));
  ok('у PALM RUSH своя подпись и пометка про сервер', rush.kicker === 'За углом · набережная Неон-Бэй' && /не нужен сервер/.test(rush.note) && rush.count === '05 / 05', JSON.stringify(rush));
  ok('PALM RUSH не «будят»: сервера у неё нет', !ext.some((u) => u.includes('palm-rush')), ext.join(', '));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(800);
  s = await st(); ok('по кругу → Дикий Запад', s.title === 'Дикий Запад' && s.href === 'https://dikiy-zapad.onrender.com/', s.title);
  await p.keyboard.press('Escape'); await p.waitForTimeout(800);
  s = await st(); ok('Esc → обзор', !s.cls.includes('is-focus') && s.hash === '', s.cls + ' ' + s.hash);
  await p.keyboard.press('3'); await p.waitForTimeout(800);
  s = await st(); ok('клавиша 3 → Под Землёй', s.title === 'Под Землёй');
  await p.keyboard.press('4'); await p.waitForTimeout(800);
  s = await st(); ok('клавиша 4 → ТАКСИ', s.title === 'ТАКСИ' && s.pressed[3] === 'true', s.title);
  await p.keyboard.press('5'); await p.waitForTimeout(800);
  s = await st(); ok('клавиша 5 → PALM RUSH', s.title === 'PALM RUSH' && s.pressed[4] === 'true', s.title);
  await p.click('#p-back'); await p.waitForTimeout(800);
  s = await st(); ok('«Все комнаты» → обзор', !s.cls.includes('is-focus'));
  await p.waitForTimeout(1500);
  await p.click('.tag >> nth=0'); await p.waitForTimeout(800);
  s = await st(); ok('клик по подписи → Дикий Запад', s.title === 'Дикий Запад');
  await p.click('#p-prev'); await p.waitForTimeout(800);
  s = await st(); ok('кнопка ← по кругу → PALM RUSH', s.title === 'PALM RUSH');
  await p.screenshot({ path: 'shots/palm-rush.png', timeout: 150000 });
  await p.click('#p-prev'); await p.waitForTimeout(800);
  s = await st(); ok('кнопка ← ещё раз → ТАКСИ', s.title === 'ТАКСИ');
  await p.screenshot({ path: 'shots/taxi.png', timeout: 150000 });
  await p.click('.sw >> nth=1'); await p.waitForTimeout(800);
  s = await st(); ok('переключатель 02 → ГРЯЗЬ', s.title === 'ГРЯЗЬ');
  await p.click('.sw >> nth=1'); await p.waitForTimeout(800);
  s = await st(); ok('повторный клик 02 → обзор', !s.cls.includes('is-focus'));
  // в обзоре (пока сцену не вращали) подписи не выходят за края экрана и не лежат друг на друге
  await p.waitForTimeout(2500);
  // рамка текста подписи: без полей кнопки и без скрытых строк
  const textBoxes = () => [...document.querySelectorAll('.tag')].map((t) => {
    const rs = [...t.children].map((c) => c.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);
    return [Math.round(Math.min(...rs.map((r) => r.left))), Math.round(Math.min(...rs.map((r) => r.top))), Math.round(Math.max(...rs.map((r) => r.right))), Math.round(Math.max(...rs.map((r) => r.bottom)))];
  });
  const boxes = await p.evaluate(textBoxes);
  const inside = boxes.every(([l, , r]) => l >= 0 && r <= 1000);
  const apart = boxes.every((a, i) => boxes.every((b, j) => i >= j || a[2] + 4 <= b[0] || b[2] + 4 <= a[0] || a[3] + 2 <= b[1] || b[3] + 2 <= a[1]));
  ok('подписи целиком на экране и не накладываются', inside && apart, JSON.stringify(boxes));
  // перетаскивание не открывает комнату
  await p.mouse.move(500, 300); await p.mouse.down(); await p.mouse.move(600, 320, { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(600);
  s = await st(); ok('перетаскивание не открывает комнату', !s.cls.includes('is-focus'), s.cls);
  // подписи: три комнаты, такси и PALM RUSH
  const tags = await p.evaluate(() => [...document.querySelectorAll('.tag')].map((t) => t.querySelector('.tag-name').textContent + ' | ' + t.querySelector('.tag-cta').textContent));
  ok('пять подписей, у такси и PALM RUSH свои кнопки', tags.length === 5 && tags[3] === 'ТАКСИ | Сесть за руль →' && tags[4] === 'PALM RUSH | Угнать купе →' && tags[0].endsWith('Войти в комнату →'), tags.join('; '));
  // клик по самой улице с такси
  await p.waitForTimeout(1200);
  const tp = await p.evaluate(() => { const r = document.querySelectorAll('.tag')[3].getBoundingClientRect(); return [r.x + r.width / 2, r.y - 80]; });
  await p.mouse.click(tp[0], tp[1]); await p.waitForTimeout(1500);
  s = await st(); ok('клик по улице с такси открывает ТАКСИ', s.title === 'ТАКСИ', s.title);
  await p.keyboard.press('Escape'); await p.waitForTimeout(2000);
  // клик по самой набережной
  const rp = await p.evaluate(() => { const r = document.querySelectorAll('.tag')[4].getBoundingClientRect(); return [r.x + r.width / 2, r.y - 80]; });
  await p.mouse.click(rp[0], rp[1]); await p.waitForTimeout(1500);
  s = await st(); ok('клик по набережной открывает PALM RUSH', s.title === 'PALM RUSH', s.title);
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
  // PALM RUSH: глубокая ссылка и переход в игру
  const r = await ctx.newPage();
  const ext3 = [];
  await setup(r, { onExternal: (u) => ext3.push(u) });
  await r.addInitScript(() => { window.__hubTest = true; });
  await r.goto('https://hub.test/index.html#palm-rush');
  await r.waitForFunction(() => !document.body.classList.contains('is-loading') && !!document.querySelector('#p-play'), null, { timeout: 90000 });
  await r.waitForTimeout(2500);
  ok('hash #palm-rush открывает PALM RUSH', (await r.evaluate(() => document.querySelector('#p-title').textContent)) === 'PALM RUSH');
  await r.click('#p-play'); await r.waitForTimeout(2500);
  ok('«Играть» ведёт на palm-rush.onrender.com', ext3.some((u) => u.startsWith('https://palm-rush.onrender.com/')), ext3.join(', '));
  // телефон стоя: две улицы рядом на нижнем этаже, подписи не слипаются и не уходят под переключатель
  const ph = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const m = await ph.newPage();
  await setup(m);
  await m.addInitScript(() => { window.__hubTest = true; });
  await m.goto('https://hub.test/index.html');
  await m.waitForFunction(() => !document.body.classList.contains('is-loading'), null, { timeout: 90000 });
  await m.waitForTimeout(4500);
  const mb = { portrait: await m.evaluate(() => document.body.classList.contains('portrait')), sw: await m.evaluate(() => Math.round(document.querySelector('#switch').getBoundingClientRect().top)), tags: await m.evaluate(textBoxes) };
  const [tx, rx] = [mb.tags[3], mb.tags[4]];
  ok('телефон: PALM RUSH слева от такси, на одном этаже', mb.portrait && rx[2] + 4 <= tx[0] && Math.abs(rx[1] - tx[1]) < 30, JSON.stringify(mb.tags.slice(3)));
  ok('телефон: подписи на экране и выше переключателя', mb.tags.every(([l, , q, bt]) => l >= 0 && q <= 390 && bt <= mb.sw), `переключатель ${mb.sw}; ` + JSON.stringify(mb.tags));
  await m.screenshot({ path: 'shots/phone.png', timeout: 150000 });
  await ph.close();
  console.log(results.join('\n'));
  console.log(log.filter((l) => !l.includes('ERR_FAILED')).slice(0, 20).join('\n') || 'no console errors');
  await b.close();
})();
