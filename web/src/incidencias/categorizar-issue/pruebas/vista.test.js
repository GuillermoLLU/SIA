import { test } from 'node:test';
import assert from 'node:assert/strict';
import { falloHtml, fijaHtml, formularioHtml } from '../ayudantes-vista.js';
import { DATOS, ISSUE, VALORES } from './constantes.js';

const nivel = (html, nombre) => html.match(new RegExp(`<input type="hidden" name="${nombre}" value="([^"]*)">\\s*<button type="button" id="[^"]+" class="pick-btn" data-pick-btn aria-haspopup="listbox" aria-expanded="false"( disabled)?><span data-pick-label[^>]*>([^<]*)</span>`)).slice(1);

test('lo que ya tiene, en sus dos grupos, con raya en lo que falta', () => {
  const html = fijaHtml({ categorization: { product: ['AYS <BR>', '', ''], productName: '', operational: 'TEC' } });
  assert.match(html, /^<div class="iss-cat-fija" data-marca="categorizacion-fija"><div><h4 class="iss-sub">Categorización de producto<\/h4>\s*<dl><dt>Nivel 1<\/dt><dd>AYS &lt;BR&gt;<\/dd><dt>Nivel 2<\/dt><dd>—<\/dd>/);
  assert.match(html, /<h4 class="iss-sub">Categorización operacional<\/h4>\s*<dl><dt>Categoría<\/dt><dd>TEC<\/dd><\/dl>/);
});

test('si no se puede cargar, el motivo y lo que ya tiene', () => {
  assert.match(falloHtml(ISSUE, 'Sin <Remedy>'), /^<p class="iss-act-err" data-marca="error-de-la-categorizacion">Sin &lt;Remedy&gt;<\/p><div class="iss-cat-fija"/);
});

test('el formulario: el tipo de ticket, el título tras la base con lo que cabe y cada nivel con lo elegido y lo que es', () => {
  const html = formularioHtml({ datos: DATOS, valores: VALORES });
  assert.match(html, /<p class="iss-cat-type"><span class="iss-low">Tipo de ticket<\/span> Incidencia · restauración del servicio de usuario<\/p>/);
  assert.match(html, /<span>100297 Alta - <\/span><input name="title" type="text" maxlength="86" value="Fallo" placeholder="Lo que pasa, en pocas palabras" autocomplete="off" \/>/);
  assert.match(html, /<small>Se añade al resumen de Remedy\. Como mucho 86 caracteres\.<\/small>/);
  assert.deepEqual([nivel(html, 'cat:product:0'), nivel(html, 'cat:product:3'), nivel(html, 'cat:operational:0')], [['AYS BR', undefined, 'AYS BR'], ['GESTION', undefined, 'GESTION'], ['BUG DEL SISTEMA', undefined, 'BUG DEL SISTEMA']]);
  assert.match(html, /<span>Nivel 1 <span class="iss-cat-tip" tabindex="0" title="Almacén \(empiezan por AYS\)\.[^"]*" aria-label="Almacén/);
  assert.match(html, /<small class="iss-cat-hint">Fallo de la aplicación SGA/);
  assert.match(html, /<footer><button class="lab-btn primary" type="submit" data-marca="guardar-la-categorizacion">Guardar en Remedy<\/button><\/footer>/);
  assert.doesNotMatch(html, /falta-por-cubrir|<p class="iss-act-err">|No disponible/);
});

test('lo que falta se dice y no deja guardar; un nivel sin opciones se apaga y lo dice; lo que no es de su ticket, aparte', () => {
  const html = formularioHtml({ datos: DATOS, valores: { title: '', product: ['AYS PL', 'ECOM ZARA', '', ''], operational: ['MAESTROS'] } });
  assert.match(html, /<p class="iss-cat-missing" data-marca="falta-por-cubrir">Falta por cubrir: Categoría operacional\.<\/p>/);
  assert.match(html, /data-marca="guardar-la-categorizacion" disabled>/);
  assert.deepEqual(nivel(html, 'cat:product:2'), ['', ' disabled', 'Sin opciones en el catálogo']);
  assert.match(html, /<li role="presentation" class="pick-group">No disponible para este ticket<\/li><li role="option" data-pick-opt="MAESTROS" aria-selected="true">MAESTROS<\/li><li role="presentation" class="pick-group">Incidencia<\/li>/);
  assert.match(html, /<li role="option" data-pick-opt="TECAD" aria-selected="false" aria-disabled="true" title="Reservada/);
});

test('guardando: todo apagado y el botón lo dice; con un rechazo, su motivo', () => {
  const html = formularioHtml({ datos: DATOS, valores: VALORES, guardando: true, error: 'Remedy <no>' });
  assert.match(html, /autocomplete="off" disabled \/>/);
  assert.deepEqual(nivel(html, 'cat:product:0')[1], ' disabled');
  assert.match(html, /<p class="iss-act-err">Remedy &lt;no&gt;<\/p>/);
  assert.match(html, /data-marca="guardar-la-categorizacion" disabled>Guardando…<\/button>/);
});

test('la de otra persona se ve, apagada, y dice por qué no se edita', () => {
  const html = formularioHtml({ datos: { ...DATOS, editable: false, serviceType: '' }, valores: VALORES });
  assert.match(html, /Tipo de ticket<\/span> Sin tipo en Remedy/);
  assert.match(html, /<p class="iss-low">Solo se edita en una incidencia de tu mesa\.<\/p>/);
  assert.deepEqual([nivel(html, 'cat:operational:0')[1], /type="submit"/.test(html), /<p class="iss-act-err" hidden><\/p>/.test(html)], [' disabled', false, true]);
});

test('lo que tiene en un nivel sin opciones se ve, para cambiarlo, sin lo que significa si no es la operacional; la base, escapada', () => {
  const html = formularioHtml({ datos: { ...DATOS, base: '1 <A>' }, valores: { title: '', product: ['AYS PL', 'ECOM ZARA', 'TEC', ''], operational: [''] } });
  assert.deepEqual(nivel(html, 'cat:product:2'), ['TEC', undefined, 'TEC']);
  assert.doesNotMatch(html, /iss-cat-hint/);
  assert.match(html, /<span>1 &lt;A&gt; - <\/span>/);
});

test('un bug escalado: la operacional apagada, con que no se cambia; lo demás, editable', () => {
  const html = formularioHtml({ datos: { ...DATOS, bug: true }, valores: { ...VALORES, operational: ['BUG DEL SISTEMA'] } });
  assert.deepEqual(nivel(html, 'cat:operational:0').slice(0, 2), ['BUG DEL SISTEMA', ' disabled']);
  assert.equal(nivel(html, 'cat:product:0')[1], undefined);
  assert.match(html, /<small class="iss-cat-hint">La puso SIA al escalar a un N3 o al unirla a su escalado: no se cambia a mano\.<\/small>/);
  assert.doesNotMatch(formularioHtml({ datos: DATOS, valores: VALORES }), /La puso SIA/);
});
