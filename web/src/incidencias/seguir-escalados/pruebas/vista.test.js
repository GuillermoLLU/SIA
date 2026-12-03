import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaDeLasMiasHtml, tarjetaDelEquipoHtml } from '../ayudantes-vista.js';
import { issue } from './ayudantes.js';
import { AHORA, ESCALADO, REFRESCAR } from './constantes.js';

const filas = (html) => (html.match(/class="iss-esc-row"/g) || []).length;

test('las mías: la tarjeta Seguimiento con su pista, Mías elegida, cuántas hay, Refrescar y sin pie', () => {
  const html = tarjetaDeLasMiasHtml({ mias: [issue()], escalados: { checkedAt: null, items: [] }, ahora: AHORA }, REFRESCAR);
  assert.match(html, /^<section class="iss-card iss-col" data-list="waiting">\s*<div class="iss-card-h"><h3 title="Pendientes de terceros: lo tuyo o los escalados de todo el equipo">Seguimiento<\/h3>/);
  assert.match(html, /<div class="iss-follow" role="tablist" aria-label="De quién"><button type="button" role="tab" data-follow="mine" aria-selected="true">Mías<\/button><button type="button" role="tab" data-follow="team" aria-selected="false">Equipo<\/button><\/div><span>1<\/span><button type="button" data-refresh>Refrescar<\/button><\/div>/);
  assert.doesNotMatch(html, /iss-foot/);
  assert.equal(filas(html), 1);
});

test('las mías: cuenta todas pero enseña doce como mucho, y sin ninguna lo dice', () => {
  const trece = Array.from({ length: 13 }, (_, n) => issue({ id: `INC${n}` }));
  const html = tarjetaDeLasMiasHtml({ mias: trece, escalados: { checkedAt: null, items: [] }, ahora: AHORA }, REFRESCAR);
  assert.deepEqual([html.match(/<span>(\d+)<\/span>/)[1], filas(html)], ['13', 12]);
  assert.match(tarjetaDeLasMiasHtml({ mias: [], escalados: { checkedAt: null, items: [] }, ahora: AHORA }, REFRESCAR), /<div class="iss-items"><p class="iss-empty">Nada esperando a otros\.<\/p><\/div>/);
});

test('las del equipo: Equipo elegida, todas, y el pie con cuándo se miraron los Jira', () => {
  const trece = Array.from({ length: 13 }, (_, n) => ({ ...ESCALADO, id: `INC${n}` }));
  const html = tarjetaDelEquipoHtml({ mias: [], escalados: { checkedAt: '2026-10-29T09:15:00', items: trece }, ahora: AHORA }, REFRESCAR);
  assert.match(html, /data-follow="mine" aria-selected="false">Mías<\/button><button type="button" role="tab" data-follow="team" aria-selected="true">Equipo/);
  assert.deepEqual([html.match(/<span>(\d+)<\/span>/)[1], filas(html)], ['13', 13]);
  assert.match(html, /<p class="iss-foot">Jira de prueba · mirado HOY 09:15 · se mira cada 30 min y al refrescar<\/p>\s*<\/section>$/);
});

test('las del equipo: sin mirar aún los Jira lo dice, y sin escalados también', () => {
  const html = tarjetaDelEquipoHtml({ mias: [], escalados: { checkedAt: null, items: [] }, ahora: AHORA }, REFRESCAR);
  assert.match(html, /<p class="iss-empty">Nadie del equipo espera a un Jira\.<\/p>[^]*<p class="iss-foot">Jira de prueba · aún sin mirar · se mira cada 30 min y al refrescar<\/p>/);
});
