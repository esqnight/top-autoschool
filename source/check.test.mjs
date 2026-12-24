import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { branches, links, faq, benefits } from '../data.js';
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
    assert.ok(statSync(join(base,url)).size>0, url);
  };
  for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) local(m[1]);
  for (const file of ['style.css','lesson.css']) {
    for (const m of read(file).matchAll(/url\("([^"]+)"\)/g)) local(m[1]);
  }
  for (const file of ['app.js','course.js','road.js','lesson.js','assets/vendor/three.module.min.js']) {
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
