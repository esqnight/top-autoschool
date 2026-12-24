import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { branches, links, faq, benefits } from '../data.js';
import { followCamera, projectRoad, runningGear } from '../driving.js';
import { REVISION } from '../assets/vendor/three.module.min.js';

const read = path => readFileSync(path, 'utf8');
const html = read('index.html');
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);

test('Якоря, SVG-градиенты и поля с описаниями имеют уникальные цели', () => {
  assert.equal(ids.length, new Set(ids).size);
  for (const match of html.matchAll(/(?:href="#|url\(#|aria-labelledby="|aria-controls=")([^")]+)[")]/g)) {
    assert.ok(ids.includes(match[1]),match[1]);
  }
  assert.doesNotMatch(html,/\bundefined\b|lorem ipsum|>Демо<|>Концепт</i);
  assert.equal(html.match(/<h1 /g).length,1);
});

test('Относительные ресурсы HTML, CSS и модулей доступны на GitHub Pages', () => {
  const local = (url, base='.') => {
    if (/^(?:https?:|data:|mailto:|tel:|#)/.test(url)) return;
    assert.doesNotMatch(url,/^\//);
    assert.ok(statSync(join(base,url.split('?')[0])).size>0, url);
  };
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) local(m[1]);
  for (const file of ['style.css','lesson.css']) {
    for (const m of read(file).matchAll(/url\("([^"]+)"\)/g)) local(m[1]);
  }
  for (const file of ['app.js','course.js','road.js','driving.js','lesson.js','assets/vendor/three.module.min.js']) {
    for (const m of read(file).matchAll(/(?:from\s*|import\()['"](\.[^"']+)['"]/g)) local(m[1],dirname(file));
  }
  assert.equal(REVISION,'180');
});

test('Содержание школы, адреса и способы связи сохранены', () => {
  assert.equal(branches.length,4);
  assert.equal(faq.length,9);
  assert.equal(benefits.length,8);
  assert.equal(html.match(/<details name="faq">/g).length,9);
  for (const pair of [...faq,...benefits]) for (const s of pair) assert.ok(html.includes(s),s);
  for (const [n,b] of branches.entries()) {
    for (const s of [b.name,b.phone,b.address,b.hours,b.whatsapp,b.map.replaceAll('&','&amp;'),'data-branch="'+n+'"','data-map="'+n+'"']) {
      assert.ok(html.includes(s),s);
    }
  }
  for (const s of Object.values(links)) assert.ok(html.includes(s),s);
});

test('Внешние виджеты загружаются по запросу, форма не отправляет контакты через URL страницы', () => {
  assert.doesNotMatch(html, /<iframe|<script[^>]+src="https:|<form[^>]*action=/);
  assert.match(html, /<form id="request" method="dialog">/);
  assert.match(html, /<meta name="robots" content="noindex, nofollow">/);
  for (const key of ['gear','theory','tempo']) {
    assert.equal(html.split('name="'+key+'"').length,5);
  }
  assert.equal(html.split('name="branch"').length,3);
  assert.equal(html.split('name="student"').length,2);
});

test('Первый экран использует исходный логотип и отдельные колёса на одной сцене', () => {
  const title = html.match(/<h1 id="title">([\s\S]*?)<\/h1>/)[1];
  assert.match(title,/Автошкола /);
  assert.match(title,/<img [^>]*src="assets\/brand\/logo\.png"[^>]*alt="ТОП"/);
  assert.doesNotMatch(title, /<svg|>ТОП</);
  const scene = html.split('<div class="stage">')[1].split('<ul class="wrap facts">')[0];
  assert.equal(scene.match(/data-wheel="front"/g).length,1);
  assert.equal(scene.match(/data-wheel="rear"/g).length,1);
  assert.match(scene,/id="drive-toggle"/);
  assert.match(scene,/class="tracking-rig"/);
  assert.equal(scene.match(/data-scroll=/g).length,6);
});

test('Колесо за длину окружности делает один оборот в направлении движения', () => {
  const c = 2 * Math.PI * .295;
  assert.ok(Math.abs(runningGear(c / 4).angle + Math.PI/2) < 1e-10);
  assert.ok(Math.abs(runningGear(c).angle) < 1e-10);
});

test('Точки касания и перспектива движения согласованы на четырёх размерах экрана', () => {
  // CSS pixels for the panorama and the 1200×724 car artboard.
  for (const [width, height, size, x, bottom] of [
    [429,370,319,103,48], [523,370,389,126,48], [1393,647,790,547,66], [1800,780,884,774,81]
  ]) {
    const sx = size*1540/width/1200;
    const sy = size*720/height/1200;
    const frontX = x*1540/width+557*sx;
    const frontY = (height-bottom)*720/height-56*sy;
    const road = projectRoad(frontX,frontY,486.5*sx,71*sy,417,1540);
    const rearDepth = 1+2.476*road.depthPerMetre;
    const rearX = road.vanishingX-road.distance/rearDepth;
    const rearY = 417+(frontY-417)/rearDepth;
    assert.ok(road.near>.19 && road.far>1 && road.vanishingX>1540);
    assert.ok(Math.abs(rearX-frontX-486.5*sx)<1e-5);
    assert.ok(Math.abs(rearY-frontY+71*sy)<1e-5);
    for(let i=0;i<800;i++){
      const m = i/10, zoom = followCamera(m,road.depthPerMetre);
      const {pitch, lift} = runningGear(m);
      assert.ok(zoom>.85 && zoom<1.06);
      assert.ok(Math.abs(pitch)<.42 && Math.abs(lift)<1.7);
    }
  }
});
