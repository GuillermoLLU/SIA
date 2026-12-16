import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaHtml } from '../ayudantes-familia.js';
import { abribles } from './ayudantes.js';
import { CON_ANTECEDENTES, FAMILIA, FUERA } from './constantes.js';

const nodos = (html) => [...html.matchAll(/data-nodo="([^"]*)" data-papel="([^"]*)"( data-actual)?/g)].map(([, id, papel, actual]) => [id, papel, Boolean(actual)]);

test('la familia: la padre remarcada arriba y sus hijas colgando, con la que se trata marcada', () => {
  const html = familiaHtml('INC7', FAMILIA, false, false);
  assert.match(html, /<h4 class="iss-sub">Familia<\/h4>/);
  assert.deepEqual(nodos(html), [['INC1', 'padre', false], ['INC7', 'hija', true], ['INC&lt;8&gt;', 'hija', false]]);
  assert.match(html, /<span class="iss-code">INC1<\/span><span class="iss-node-tag is-parent">Padre<\/span><\/span>\s*<span class="iss-node-data">En curso · Centro 100537<\/span>/);
  assert.match(html, /<span class="iss-code">INC7<\/span><span class="iss-node-tag" data-origen="sia">SIA<\/span><span class="iss-node-tag is-current">La que tratas<\/span><\/span>\s*<span class="iss-node-data">Asignada · Centro —<\/span>/);
  assert.match(html, /<span class="iss-code">INC&lt;8&gt;<\/span><span class="iss-node-tag" data-origen="remedy">Remedy<\/span><\/span>\s*<span class="iss-node-data">Pendiente · Centro 200<\/span>/);
  assert.equal((html.match(/class="iss-node is-current"/g) || []).length, 1);
});

test('una padre fuera de la foto: su código y que está fuera de la foto', () => {
  assert.match(familiaHtml('INC7', FUERA, false, false), /<span class="iss-code">INC9<\/span><span class="iss-node-tag is-parent">Padre<\/span><\/span>\s*<span class="iss-node-data">Fuera de la foto · Centro —<\/span>/);
});

test('sin familia, lo dice', () => {
  assert.match(familiaHtml('INC7', null, false, false), /<p class="iss-empty" data-marca="sin-familia">No está relacionada con ninguna\.<\/p>/);
  assert.doesNotMatch(familiaHtml('INC7', null, false, false), /data-nodo/);
});

test('quien no la tiene no ve Buscar recurrencia ni Quitar, aunque sea nueva', () => {
  const html = familiaHtml('INC7', FAMILIA, false, true);
  assert.doesNotMatch(html, /data-act="recurrence"|data-quitar-relacion/);
});

test('quien la tiene ve Quitar solo en las relaciones de SIA que puede quitar y, con el grupo hecho, Buscar recurrencia debajo para buscar más; si es nueva, solo Buscar recurrencia', () => {
  const html = familiaHtml('INC7', FAMILIA, true, false);
  assert.deepEqual([...html.matchAll(/data-quitar-relacion data-issue="([^"]*)" data-child="([^"]*)" aria-label="([^"]*)">Quitar</g)].map(([, issue, hija, etiqueta]) => [issue, hija, etiqueta]), [['INC7', 'INC7', 'Quitar la relación con INC7']]);
  assert.match(html, /<\/div>\s*<div class="iss-rec-start"><button type="button" class="lab-btn primary" data-act="recurrence" data-marca="buscar-recurrencia">Buscar recurrencia<\/button><\/div>\s*<\/section>$/);
  assert.doesNotMatch(familiaHtml('INC7', CON_ANTECEDENTES, true, false) + familiaHtml('INC7', null, true, false), /data-act="recurrence"/);
  assert.match(familiaHtml('INC7', null, true, true), /^<section class="iss-family is-solo" data-marca="familia" data-issue="INC7">\s*<div class="iss-rec-start"><button type="button" class="lab-btn primary" data-act="recurrence" data-marca="buscar-recurrencia">Buscar recurrencia<\/button><\/div>\s*<\/section>$/);
});

test('un origen que no se conoce sale tal cual', () => {
  assert.match(familiaHtml('INC1', { ...FAMILIA, children: [{ ...FAMILIA.children[0], source: 'otro' }] }, false, false), /data-origen="otro">otro</);
});

test('los antecedentes: una rama aparte con cada uno marcado, su estado y su centro; sin ninguno, no hay rama', () => {
  const html = familiaHtml('INC1', { ...FAMILIA, backgrounds: CON_ANTECEDENTES.backgrounds }, false, false);
  assert.match(html, /<div class="iss-tree-backgrounds" data-marca="antecedentes">\s*<span class="iss-low">Antecedentes<\/span>/);
  assert.deepEqual(nodos(html).filter(([, papel]) => papel === 'antecedente'), [['INC&lt;20&gt;', 'antecedente', false], ['INC21', 'antecedente', false]]);
  assert.match(html, /<span class="iss-code">INC&lt;20&gt;<\/span><span class="iss-node-tag is-background">Antecedente<\/span><\/span>\s*<span class="iss-node-data">Cerrada · Centro 300<\/span>/);
  assert.doesNotMatch(familiaHtml('INC1', FAMILIA, false, false), /data-marca="antecedentes"/);
});

test('sola con antecedentes: ella como raíz, sin marca de padre ni hijas', () => {
  const html = familiaHtml('INC7', CON_ANTECEDENTES, true, false);
  assert.deepEqual(nodos(html)[0], ['INC7', 'sola', true]);
  assert.doesNotMatch(html, /is-parent|iss-tree-children/);
});

test('las otras incidencias de la familia que están en la foto se abren con doble clic; la que tratas y las de fuera, no', () => {
  assert.deepEqual([abribles(familiaHtml('INC7', FAMILIA, false, false)), abribles(familiaHtml('INC7', FUERA, false, false)), abribles(familiaHtml('INC7', CON_ANTECEDENTES, false, false))], [['INC1', 'INC&lt;8&gt;'], [], ['INC&lt;20&gt;']]);
});
