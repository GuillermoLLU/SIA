import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relacionadasHtml } from '../ver-relacionadas.js';
import { filasDe, otra } from './ayudantes.js';
import { AHORA, ISSUE } from './constantes.js';

test('las enlazadas en Remedy solo si las trae, cada una en su caja y escapada', () => {
  assert.doesNotMatch(relacionadasHtml(ISSUE, [], AHORA), /data-marca="enlazadas"/);
  assert.match(relacionadasHtml({ ...ISSUE, related: 'INC1 | <INC2>' }, [], AHORA), /^<h4 class="iss-sub">Enlazadas en Remedy<\/h4><p class="iss-linked" data-marca="enlazadas"><span>INC1<\/span><span>&lt;INC2&gt;<\/span><\/p>/);
});

test('las del mismo centro: cuántas son y una fila por cada una', () => {
  const html = relacionadasHtml(ISSUE, [otra(), otra({ id: 'INC9' })], AHORA);
  assert.match(html, /<h4 class="iss-sub">Del mismo centro <span class="iss-low">· 2<\/span><\/h4>\s*<div class="iss-items" data-marca="del-mismo-centro">/);
  assert.equal(filasDe(html), 2);
});

test('sin otras del mismo centro, lo dice', () => {
  const html = relacionadasHtml(ISSUE, [], AHORA);
  assert.match(html, /<span class="iss-low">· 0<\/span><\/h4>\s*<p class="iss-empty">Ninguna otra abierta de este centro\.<\/p>/);
  assert.equal(filasDe(html), 0);
});

test('las parecidas, aún por conectar: lo que serán', () => {
  assert.match(relacionadasHtml(ISSUE, [], AHORA), /<h4 class="iss-sub">Parecidas <span class="iss-badge">Por conectar<\/span><\/h4>\s*<p class="iss-pending">Incidencias de otros centros con el mismo problema y cómo se resolvieron\.<\/p>$/);
});
