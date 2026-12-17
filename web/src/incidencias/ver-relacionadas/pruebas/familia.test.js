import { test } from 'node:test';
import assert from 'node:assert/strict';
import { familiaHtml } from '../ayudantes-familia.js';
import { abribles } from './ayudantes.js';
import { CON_ANTECEDENTES, FAMILIA, FUERA } from './constantes.js';

const nodos = (html) => [...html.matchAll(/data-nodo="([^"]*)" data-papel="([^"]*)"( data-actual)?/g)].map(([, id, papel, actual]) => [id, papel, Boolean(actual)]);
const cajas = (html) => [...html.matchAll(/class="iss-plus[^"]*" data-act="([^"]*)" data-marca="([^"]*)"/g)].map(([, acto, marca]) => [acto, marca]);

test('la familia: la padre remarcada arriba y sus hijas colgando, sin origen, con la que se trata marcada sin etiqueta', () => {
  const html = familiaHtml('INC7', FAMILIA, false);
  assert.match(html, /<h4 class="iss-sub">Familia<\/h4>/);
  assert.deepEqual(nodos(html), [['INC1', 'padre', false], ['INC7', 'hija', true], ['INC&lt;8&gt;', 'hija', false]]);
  assert.match(html, /<span class="iss-code">INC1<\/span><span class="iss-node-tag is-parent">Padre<\/span><\/span>\s*<span class="iss-node-data">En curso · Centro 100537<\/span>/);
  assert.match(html, /<span class="iss-code">INC7<\/span><\/span>\s*<span class="iss-node-data">Asignada · Centro —<\/span>/);
  assert.match(html, /<span class="iss-code">INC&lt;8&gt;<\/span><\/span>\s*<span class="iss-node-data">Pendiente · Centro 200<\/span>/);
  assert.equal((html.match(/class="iss-node is-current"/g) || []).length, 1);
});

test('la familia va en su contenido, con el hueco de la búsqueda escondido detrás', () => {
  assert.match(familiaHtml('INC7', FAMILIA, false), /^<section class="iss-family" data-marca="familia" data-issue="INC7">\s*<div class="iss-family-content" data-marca="contenido-de-la-familia">[\s\S]*<\/div>\s*<div class="iss-family-search" data-marca="hueco-de-busqueda" hidden><\/div>\s*<\/section>$/);
});

test('una padre fuera de la foto: su código y que está fuera de la foto', () => {
  assert.match(familiaHtml('INC7', FUERA, false), /<span class="iss-code">INC9<\/span><span class="iss-node-tag is-parent">Padre<\/span><\/span>\s*<span class="iss-node-data">Fuera de la foto · Centro —<\/span>/);
});

test('sin familia y sin ser tuya, lo dice, sin caja +', () => {
  const html = familiaHtml('INC7', null, false);
  assert.match(html, /<p class="iss-empty" data-marca="sin-familia">No está relacionada con ninguna\.<\/p>/);
  assert.deepEqual([nodos(html), cajas(html)], [[], []]);
});

test('sin familia y tuya: solo la caja + grande para buscar relaciones, centrada', () => {
  const html = familiaHtml('INC7', null, true);
  assert.match(html, /^<section class="iss-family is-solo" data-marca="familia" data-issue="INC7">\s*<div class="iss-family-content" data-marca="contenido-de-la-familia"><button type="button" class="iss-plus is-big" data-act="recurrence" data-marca="buscar-relaciones" aria-label="Buscar relaciones" title="Buscar relaciones"><span>\+<\/span><\/button><\/div>/);
  assert.doesNotMatch(html, /sin-familia|iss-sub/);
});

test('con familia y tuya: una caja + al final de las hijas para añadir más y otra en la rama de antecedentes, aunque no haya ninguno; el icono de quitar enlace, dentro del nodo, solo en las relaciones que puede quitar, de SIA o de Remedy', () => {
  const html = familiaHtml('INC7', FAMILIA, true);
  assert.deepEqual(cajas(html), [['recurrence-add', 'anadir-hijas'], ['recurrence-add-background', 'anadir-antecedentes']]);
  assert.match(html, /<li class="iss-tree-child"><button type="button" class="iss-plus" data-act="recurrence-add" data-marca="anadir-hijas" aria-label="Añadir hijas" title="Añadir hijas"><span>\+<\/span><\/button><\/li><\/ul>/);
  assert.match(html, /<div class="iss-tree-backgrounds" data-marca="antecedentes">\s*<span class="iss-low">Antecedentes<\/span>\s*<button type="button" class="iss-plus" data-act="recurrence-add-background" data-marca="anadir-antecedentes" aria-label="Añadir antecedentes" title="Añadir antecedentes"><span>\+<\/span><\/button>/);
  assert.deepEqual([...html.matchAll(/data-quitar-relacion data-issue="([^"]*)" data-child="([^"]*)" aria-label="([^"]*)" title="Quitar la relación"><svg/g)].map(([, issue, hija, etiqueta]) => [issue, hija, etiqueta]), [['INC7', 'INC7', 'Quitar la relación con INC7']]);
});

test('quien no la tiene no ve las cajas + ni Quitar', () => {
  assert.doesNotMatch(familiaHtml('INC7', { ...FAMILIA, backgrounds: CON_ANTECEDENTES.backgrounds }, false), /iss-plus|data-quitar-relacion/);
});

test('los antecedentes: una rama aparte con cada uno marcado, su estado y su centro; sin ninguno y sin ser tuya, no hay rama', () => {
  const html = familiaHtml('INC1', { ...FAMILIA, backgrounds: CON_ANTECEDENTES.backgrounds }, false);
  assert.match(html, /<div class="iss-tree-backgrounds" data-marca="antecedentes">\s*<span class="iss-low">Antecedentes<\/span>/);
  assert.deepEqual(nodos(html).filter(([, papel]) => papel === 'antecedente'), [['INC&lt;20&gt;', 'antecedente', false], ['INC21', 'antecedente', false]]);
  assert.match(html, /<span class="iss-code">INC&lt;20&gt;<\/span><span class="iss-node-tag is-background">Antecedente<\/span><\/span>\s*<span class="iss-node-data">Cerrada · Centro 300<\/span>/);
  assert.doesNotMatch(familiaHtml('INC1', FAMILIA, false), /data-marca="antecedentes"/);
});

test('sola con antecedentes: ella como raíz, sin marca de padre; si es tuya, la caja + de las hijas busca relaciones', () => {
  const ajena = familiaHtml('INC7', CON_ANTECEDENTES, false);
  const tuya = familiaHtml('INC7', CON_ANTECEDENTES, true);
  assert.deepEqual([nodos(ajena)[0], /is-parent|iss-tree-children/.test(ajena), cajas(tuya)], [['INC7', 'sola', true], false, [['recurrence', 'anadir-hijas'], ['recurrence-add-background', 'anadir-antecedentes']]]);
});

test('las otras incidencias de la familia que están en la foto se abren con doble clic; la que tratas y las de fuera, no', () => {
  assert.deepEqual([abribles(familiaHtml('INC7', FAMILIA, false)), abribles(familiaHtml('INC7', FUERA, false)), abribles(familiaHtml('INC7', CON_ANTECEDENTES, false))], [['INC1', 'INC&lt;8&gt;'], [], ['INC&lt;20&gt;']]);
});

test('el icono de quitar enlace va dentro del nodo de su hija, después de sus datos', () => {
  assert.match(familiaHtml('INC7', FAMILIA, true), /data-nodo="INC7" data-papel="hija" data-actual>[\s\S]*?<span class="iss-node-data">[^<]*<\/span><button type="button" class="iss-node-remove" data-quitar-relacion/);
});

test('con antecedentes y tuya, cada antecedente lleva dentro de su nodo el icono de quitar enlace, con su issue y su antecedente escapados; sin ser tuya, ninguno', () => {
  const html = familiaHtml('INC7', CON_ANTECEDENTES, true);
  assert.deepEqual([...html.matchAll(/data-quitar-antecedente data-issue="([^"]*)" data-background="([^"]*)" aria-label="([^"]*)" title="Quitar el antecedente"><svg/g)].map(([, issue, antecedente, etiqueta]) => [issue, antecedente, etiqueta]), [['INC7', 'INC&lt;20&gt;', 'Quitar el antecedente INC&lt;20&gt;'], ['INC7', 'INC21', 'Quitar el antecedente INC21']]);
  assert.doesNotMatch(familiaHtml('INC7', CON_ANTECEDENTES, false), /data-quitar-antecedente/);
});
