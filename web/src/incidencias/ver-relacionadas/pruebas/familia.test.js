import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaHtml } from '../ayudantes-familia.js';
import { FAMILIA, FUERA } from './constantes.js';

const nodos = (html) => [...html.matchAll(/data-nodo="([^"]*)" data-papel="([^"]*)"( data-actual)?/g)].map(([, id, papel, actual]) => [id, papel, Boolean(actual)]);

test('la familia: la padre remarcada arriba y sus hijas colgando, con la que se trata marcada', () => {
  const html = familiaHtml('INC7', FAMILIA, false);
  assert.match(html, /<h4 class="iss-sub">Familia<\/h4>/);
  assert.deepEqual(nodos(html), [['INC1', 'padre', false], ['INC7', 'hija', true], ['INC&lt;8&gt;', 'hija', false]]);
  assert.match(html, /<span class="iss-code">INC1<\/span><span class="iss-node-tag is-parent">Padre<\/span><\/span>\s*<span class="iss-node-data">En curso · Centro 100537<\/span>/);
  assert.match(html, /<span class="iss-code">INC7<\/span><span class="iss-node-tag" data-origen="sia">SIA<\/span><span class="iss-node-tag is-current">La que tratas<\/span><\/span>\s*<span class="iss-node-data">Asignada · Centro —<\/span>/);
  assert.match(html, /<span class="iss-code">INC&lt;8&gt;<\/span><span class="iss-node-tag" data-origen="remedy">Remedy<\/span><\/span>\s*<span class="iss-node-data">Pendiente · Centro 200<\/span>/);
  assert.equal((html.match(/class="iss-node is-current"/g) || []).length, 1);
});

test('una padre fuera de la foto: su código y que está fuera de la foto', () => {
  assert.match(familiaHtml('INC7', FUERA, false), /<span class="iss-code">INC9<\/span><span class="iss-node-tag is-parent">Padre<\/span><\/span>\s*<span class="iss-node-data">Fuera de la foto · Centro —<\/span>/);
});

test('sin familia, lo dice', () => {
  assert.match(familiaHtml('INC7', null, false), /<p class="iss-empty" data-marca="sin-familia">No está relacionada con ninguna\.<\/p>/);
  assert.doesNotMatch(familiaHtml('INC7', null, false), /data-nodo/);
});

test('quien no la tiene no ve Relacionar ni Quitar', () => {
  const html = familiaHtml('INC7', FAMILIA, false);
  assert.doesNotMatch(html, /data-relacionar|data-quitar-relacion/);
});

test('quien la tiene ve Relacionar y Quitar solo en las relaciones de SIA que puede quitar', () => {
  const html = familiaHtml('INC7', FAMILIA, true);
  assert.match(html, /<form class="iss-relate" data-relacionar data-issue="INC7" novalidate>\s*<input name="with" autocomplete="off" spellcheck="false" placeholder="INC…" aria-label="Código de la incidencia que relacionar" data-marca="codigo-a-relacionar">\s*<button type="submit" class="lab-btn primary" data-marca="relacionar">Relacionar<\/button>\s*<p class="iss-relate-err" data-marca="error-de-relacionar" hidden><\/p>/);
  assert.deepEqual([...html.matchAll(/data-quitar-relacion data-issue="([^"]*)" data-child="([^"]*)" aria-label="([^"]*)">Quitar</g)].map(([, issue, hija, etiqueta]) => [issue, hija, etiqueta]), [['INC7', 'INC7', 'Quitar la relación con INC7']]);
  assert.match(familiaHtml('INC7', null, true), /data-relacionar/);
});

test('un origen que no se conoce sale tal cual', () => {
  assert.match(familiaHtml('INC1', { parent: FAMILIA.parent, children: [{ ...FAMILIA.children[0], source: 'otro' }] }, false), /data-origen="otro">otro</);
});
