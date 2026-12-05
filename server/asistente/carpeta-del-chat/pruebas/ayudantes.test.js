import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mismaRuta } from '../ayudantes.js';

for (const [una, otra] of [['/a/b', '/a/b'], ['/a/b/', '/a/B'], ['/a/b\\', '/a/b'], ['/a/b/\\/', '/a/b'], ['\\\\?\\/a/b', '/a/b'], ['/a/./b', '/a/b'], ['', '.'], ['/', '\\\\?\\/']]) {
  test(`«${una}» y «${otra}» son la misma`, () => assert.equal(mismaRuta(una, otra), true));
}

for (const [una, otra] of [['/a/b', '/a/c'], ['/a/b', '/a/b/c'], ['/a/b', ''], ['/a/x\\\\?\\b', '/a/xb'], ['/a/b', '/a\\b']]) {
  test(`«${una}» y «${otra}» no son la misma`, () => assert.equal(mismaRuta(una, otra), false));
}
