import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, fold, svg, firstLetter, TRASH_ICON } from './html.js';

test('esc: nada que se cuele como HTML, ni en atributos', () => {
  assert.equal(esc('<b class="x">a & b</b>'), '&lt;b class=&quot;x&quot;&gt;a &amp; b&lt;/b&gt;');
  assert.equal(esc(null), '');
  assert.equal(esc(3), '3');
});

test('fold: sin acentos y en minúsculas', () => {
  assert.equal(fold('Logística ÁÉÍÓÚ'), 'logistica aeiou');
  assert.equal(fold(undefined), '');
});

test('svg: los trazos dentro del marco común, con grosor y tamaño opcionales', () => {
  assert.equal(svg('<path d="M1 1"/>'), '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1"/></svg>');
  assert.match(svg('', { width: 1.5, size: 38 }), /width="38" height="38".*stroke-width="1.5"/);
  assert.match(svg('', { hidden: true }), /stroke-linejoin="round" aria-hidden="true"><\/svg>$/);
  assert.equal(TRASH_ICON, svg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>'));
});

test('firstLetter: en mayúscula, sin espacios; sin texto, «?»', () => {
  assert.equal(firstLetter(' ana'), 'A');
  assert.equal(firstLetter('   '), '?');
  assert.equal(firstLetter(null), '?');
  assert.equal(firstLetter(' ñandú'), 'Ñ');
  assert.equal(firstLetter('😀 Ana'), '😀');
  assert.equal(firstLetter('👨‍👩‍👧 Familia'), '👨‍👩‍👧');
});
