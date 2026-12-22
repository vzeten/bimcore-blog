import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {свежиеСтатьи} from '../plugins/home-posts.mjs';
import {HOME, SETS} from '../src/data/home.js';

const запись = (папка, date, ещё = {}) => ({
  metadata: {title: папка, permalink: `/blog/${папка}/`, date, readingTime: 4.2, source: `@site/blog/${папка}/index.mdx`, ...ещё},
});

test('на главную идут три последние открытые записи', () => {
  const posts = свежиеСтатьи(
    [запись('a', '2026-01-01'), запись('b', '2026-05-01'), запись('c', '2026-04-01', {unlisted: true}), запись('d', '2026-03-01'), запись('e', '2026-02-01')],
    {locale: 'en', defaultLocale: 'en'},
  );
  assert.deepEqual(posts.map((p) => p.folder), ['b', 'd', 'e']);
  assert.equal(posts[0].minutes, 5);
});

test('запись без перевода на главную перевода не попадает', () => {
  const ru = запись('b', '2026-05-01', {source: '@site/i18n/ru/docusaurus-plugin-content-blog/b/index.mdx'});
  const posts = свежиеСтатьи([запись('a', '2026-06-01'), ru], {locale: 'ru', defaultLocale: 'en'});
  assert.deepEqual(posts.map((p) => p.folder), ['b']);
});

test('тексты трёх языков одинаковы по составу, у каждого набора есть картинка и инструкция', () => {
  for (const l of ['ru', 'es']) assert.deepEqual(Object.keys(HOME[l]), Object.keys(HOME.en));
  assert.equal(SETS.length, 22);
  for (const s of SETS) {
    assert.ok(fs.existsSync(new URL(`../static/img/home/sets/${s.slug}.jpg`, import.meta.url)), s.slug);
    assert.ok(fs.existsSync(new URL(`../docs/guides/families/${s.slug}/index.mdx`, import.meta.url)), s.slug);
    assert.ok(s.en && s.ru && s.es);
  }
});
