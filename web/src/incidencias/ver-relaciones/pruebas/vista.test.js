import { test } from 'node:test';
import assert from 'node:assert/strict';
import { relacionesHtml } from '../ver-relaciones.js';
import { ISSUE, NODO, RELACIONES } from './constantes.js';

const con = (cambios) => ({ ...RELACIONES, ...cambios });
const marca = (html, nombre) => (html.match(new RegExp(`data-marca="${nombre}"`, 'g')) || []).length;

test('sin relacionar: lo dice, sin grafo, con las abiertas del método y «Buscar relaciones» en la recurrencia', () => {
  const html = relacionesHtml(ISSUE, RELACIONES);
  assert.match(html, /data-marca="familia">Sin relacionar en Remedy\.<\/p>/);
  assert.match(html, /Sin anotar\. Abiertas del centro BR · SGA, los filtros del método: <b>2<\/b> sin relacionar con esta\./);
  assert.match(html, /<p class="iss-low">Después de la recurrencia\.<\/p>/);
  assert.match(html, /data-rel-open data-step="recurrence" data-marca="buscar-relaciones">Buscar relaciones<\/button>\s*<small>Primero la recurrencia y, después, los antecedentes\.<\/small>/);
  assert.equal(marca(html, 'grupo') + marca(html, 'enlazadas'), 0);
});

test('hija o padre en Remedy, con su grupo como un árbol: la de ahora resaltada, las antecedentes marcadas y la que no se conoce, solo su número', () => {
  const grupo = { parent: NODO, children: [{ ...NODO, id: 'INC5', status: 'IN_PROGRESS', module: '' }, { ...NODO, id: 'INC7', status: 'CLOSED', centerName: '', center: '', module: '' }, { id: 'INC9', missing: true }] };
  const html = relacionesHtml(ISSUE, con({ parent: 'INC1', group: grupo, steps: { recurrence: true, background: false } }));
  assert.match(html, /Es recurrencia de <b>INC1<\/b>\./);
  assert.equal(marca(html, 'nodo'), 4);
  assert.match(html, /class="rel-nodo" data-marca="nodo" data-id="INC1" title="PDA &lt;rota&gt;">\s*<span class="rel-papel">Padre<\/span>/);
  assert.match(html, /<b class="iss-sev HIGH">Alta<\/b>/);
  assert.match(html, /<small>BR · PACKING · Asignada<\/small>/);
  assert.match(html, /class="rel-nodo yo" data-marca="nodo" data-id="INC5"[^>]*>\s*<span class="rel-papel">Hija · esta<\/span>[\s\S]*?<small>BR · En curso<\/small>/);
  assert.match(html, /class="rel-nodo hecha" data-marca="nodo" data-id="INC7"[^>]*>\s*<span class="rel-papel">Hija · antecedente<\/span>[\s\S]*?<small>— · Cerrada<\/small>/);
  assert.match(html, /<span class="rel-nodo fuera" data-marca="nodo"><span class="rel-papel">Hija<\/span><b class="iss-code">INC9<\/b><small>Fuera de la foto<\/small><\/span>/);
  assert.match(relacionesHtml(ISSUE, con({ children: ['INC2', 'INC3'] })), /Es la padre de <b>INC2<\/b>, <b>INC3<\/b>\./);
  assert.match(relacionesHtml(ISSUE, con({ group: { parent: { ...NODO, priority: 'RARA', status: 'RARO' }, children: [] } })), /<b class="iss-sev RARA">RARA<\/b>[\s\S]*· RARO<\/small>/);
});

test('los antecedentes: los del grupo sin anotar, sin ninguno, o anotados con su nota', () => {
  const hecha = { recurrence: true, background: false };
  const delGrupo = relacionesHtml(ISSUE, con({ steps: hecha, background: { found: [{ ...NODO, status: 'RESOLVED', resolved: '2026-11-20 10:00' }, { ...NODO, id: 'INC2', status: 'RARO', resolved: '' }], note: null } }));
  assert.match(delGrupo, /Su grupo tiene 2 resueltas o cerradas: son sus antecedentes, sin anotar aún\./);
  assert.match(delGrupo, /<li><b class="iss-code">INC1<\/b> · Resuelta el 20\/11 10:00 · PDA &lt;rota&gt;<\/li><li><b class="iss-code">INC2<\/b> · RARO · PDA &lt;rota&gt;<\/li>/);
  assert.match(relacionesHtml(ISSUE, con({ steps: hecha, background: { found: [NODO], note: null } })), /Su grupo tiene 1 resuelta o cerrada:/);
  assert.match(relacionesHtml(ISSUE, con({ steps: hecha })), /Sin anotar: su grupo no tiene resueltas ni cerradas\./);
  assert.match(relacionesHtml(ISSUE, con({ steps: hecha })), /data-step="background"[\s\S]*Los antecedentes, que faltan\./);
  const anotados = relacionesHtml(ISSUE, con({ steps: { recurrence: true, background: true }, background: { found: [], note: 'Sin <nada>' } }));
  assert.match(anotados, /Anotada\. Abiertas/);
  assert.match(anotados, /<p class="rel-estado">Anotados: «Sin &lt;nada&gt;»<\/p>/);
  assert.match(relacionesHtml(ISSUE, con({ steps: { recurrence: true, background: true } })), /<p class="rel-estado">Anotados\.<\/p>/);
});

test('las enlazadas del CSV, si las trae; en SISU lo dice; en una que no es de mi mesa, no se busca', () => {
  const html = relacionesHtml({ ...ISSUE, related: 'INC8 | <INC9>', sisu: true }, con({ editable: false, method: { center: '', module: 'PACKING', q: '' } }));
  assert.match(html, /<p class="rel-enlazadas" data-marca="enlazadas"><span>INC8<\/span><span>&lt;INC9&gt;<\/span><\/p>/);
  assert.match(html, /Abiertas de todos los centros · módulo PACKING · SISU/);
  assert.match(html, /<p class="iss-low">Solo se relaciona en una incidencia de tu mesa\.<\/p>$/);
  assert.equal(marca(html, 'buscar-relaciones'), 0);
});
