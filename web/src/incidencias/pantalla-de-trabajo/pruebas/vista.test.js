import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pantallaHtml } from '../ayudantes-vista.js';
import { issue, partes, pestanasDe } from './ayudantes-puras.js';

test('las cuatro pestañas, en orden, con la elegida marcada y Seguimiento con lo que le dan', () => {
  assert.deepEqual(pestanasDe(pantallaHtml(partes({ pestana: 'detail', pestanaDeSeguimiento: 'Seguimiento<span>2</span>' }))), ['detail true Detalle', 'notes false Seguimiento<span>2</span>', 'categorization false Categorización', 'related false Relacionadas']);
  assert.deepEqual(pestanasDe(pantallaHtml(partes({ pestana: 'notes' }))), ['detail false Detalle', 'notes true Seguimiento', 'categorization false Categorización', 'related false Relacionadas']);
  assert.deepEqual(pestanasDe(pantallaHtml(partes({ pestana: 'related' }))), ['detail false Detalle', 'notes false Seguimiento', 'categorization false Categorización', 'related true Relacionadas']);
  assert.deepEqual(pestanasDe(pantallaHtml(partes({ pestana: 'categorization' }))), ['detail false Detalle', 'notes false Seguimiento', 'categorization true Categorización', 'related false Relacionadas']);
});

test('una pestaña que no existe no marca ninguna ni enseña ningún panel', () => {
  const html = pantallaHtml(partes({ pestana: 'otra' }));
  assert.deepEqual([pestanasDe(html).map((p) => p.split(' ')[1]), html.match(/data-wpanel="[a-z]+" hidden/g).length], [['false', 'false', 'false', 'false'], 4]);
});

test('Relacionadas cuenta las del mismo centro, y solo ella; sin ninguna, no lleva número', () => {
  assert.deepEqual(pestanasDe(pantallaHtml(partes({ pestana: 'detail', delMismoCentro: [{}, {}] }))), ['detail true Detalle', 'notes false Seguimiento', 'categorization false Categorización', 'related false Relacionadas<span>2</span>']);
  assert.deepEqual([pantallaHtml(partes({ pestana: 'detail', delMismoCentro: [{}] })), pantallaHtml(partes({ pestana: 'detail', delMismoCentro: Array(12).fill({}) })), pantallaHtml(partes({ pestana: 'detail', delMismoCentro: [] }))].map((h) => pestanasDe(h)[3]), ['related false Relacionadas<span>1</span>', 'related false Relacionadas<span>12</span>', 'related false Relacionadas']);
});

test('cada panel lleva lo que le dan y solo el de la pestaña elegida está a la vista', () => {
  const html = pantallaHtml(partes({ pestana: 'notes' }));
  assert.match(html, /<div class="iss-wpanel" data-wpanel="detail" hidden>\s*<p data-marca="detalle"><\/p>\s*<\/div>/);
  assert.match(html, /<div class="iss-wpanel nt-panel" data-wpanel="notes">\s*<ol data-marca="conversacion"><\/ol>\s*<form data-marca="barra"><\/form>\s*<\/div>/);
  assert.match(html, /<div class="iss-wpanel" data-wpanel="categorization" hidden>\s*<div data-marca="categorizacion"><\/div>\s*<\/div>/);
  assert.match(html, /<div class="iss-wpanel" data-wpanel="related" hidden>\s*<ul data-marca="relacionadas"><\/ul>\s*<\/div>/);
});

test('la cabecera: Volver al panel, el título escapado con su title y la cabecera que le dan', () => {
  assert.match(pantallaHtml(partes({ pestana: 'detail' })), /^<div class="iss-work-page" data-marca="pantalla-de-trabajo">\s*<header class="iss-work-h">\s*<button class="lab-btn primary" data-back>Volver al panel<\/button>\s*<h2 title="PDA &lt;sin red&gt;">PDA &lt;sin red&gt;<\/h2>\s*<div data-marca="cabecera"><\/div>\s*<\/header>/);
});

test('el título vacío o muy largo va tal cual, escapado; el que lleva comillas no rompe su title', () => {
  const largo = 'x'.repeat(4000);
  assert.match(pantallaHtml(partes({ pestana: 'detail', issue: issue({ text: '' }) })), /<h2 title=""><\/h2>/);
  assert.match(pantallaHtml(partes({ pestana: 'detail', issue: issue({ text: largo }) })), new RegExp(`<h2 title="${largo}">${largo}</h2>`));
  assert.match(pantallaHtml(partes({ pestana: 'detail', issue: issue({ text: 'Dice "ya" & <b>' }) })), /<h2 title="Dice &quot;ya&quot; &amp; &lt;b&gt;">Dice &quot;ya&quot; &amp; &lt;b&gt;<\/h2>/);
});

test('sin estar pendiente, a la derecha los datos y el chat con su botón de ampliar y su hueco', () => {
  const html = pantallaHtml(partes({ pestana: 'detail' }));
  assert.match(html, /<div class="iss-side">\s*<section class="iss-keys" data-marca="datos"><\/section>\s*<aside class="iss-card iss-chat" aria-label="Resolución asistida por IA">\s*<button type="button" class="iss-chat-expand" data-chat-expand title="Ampliar el chat" aria-label="Ampliar el chat"><svg viewBox="0 0 24 24"[^]*?<\/svg><\/button>\s*<div class="iss-chat-body" data-marca="hueco-del-chat"><\/div>\s*<\/aside>\s*<\/div>/);
  assert.doesNotMatch(html, /data-marca="grandes"/);
});

test('pendiente de un tercero, en lugar del chat las grandes que le dan; sin estado, como sin estar pendiente', () => {
  const pendiente = pantallaHtml(partes({ pestana: 'detail', issue: issue({ status: 'PENDING' }) }));
  assert.match(pendiente, /<div class="iss-side">\s*<section class="iss-keys" data-marca="datos"><\/section>\s*<aside data-marca="grandes"><\/aside>\s*<\/div>/);
  assert.doesNotMatch(pendiente, /data-chat-expand|hueco-del-chat/);
  assert.match(pantallaHtml(partes({ pestana: 'detail', issue: issue({ status: undefined }) })), /data-marca="hueco-del-chat"/);
});
