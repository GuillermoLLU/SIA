import test from 'node:test';
import assert from 'node:assert/strict';
import { recurrenceHtml, recurrenceModalHtml, openMates, SEARCH_FIELDS } from './recurrence.js';

const cand = (id, o = {}) => ({ id, center: '100', text: `Texto <${id}>`, priority: 'HIGH', status: 'ASSIGNED', reported: '2026-10-01 09:00',
  parent: null, children: [], root: id, inFamily: false, ...o });
const R = { by: 'center', value: '100', method: { by: 'center', value: '100' }, options: { center: ['100', '200'], module: ['ORDERS', 'PACKING'] },
  parent: null, children: [], candidates: [cand('INC2'), cand('INC3', { parent: 'INC2', root: 'INC2' }), cand('INC4', { inFamily: true })],
  note: 'Sin recurrencia: no hay otras.', editable: true };
const ISSUE = { id: 'INC1', sisu: false };
const has = (html, text) => assert.ok(html.includes(text), `falta: ${text}`);
// el selector de un campo: desde su campo oculto hasta el final de su lista
const pickerOf = (html, name) => { const at = html.indexOf(`name="${name}"`); return html.slice(at, html.indexOf('</ul>', at)); };

test('la pestaña: lo que hay en Remedy, cuántas sin relacionar por el criterio del método y los botones', () => {
  const html = recurrenceHtml({ recurrence: R });
  has(html, '<p class="iss-recur-state">Sin relacionar.</p>');
  has(html, 'Abiertas del centro <b class="iss-code">100</b> · SGA, el criterio del método: <b>2</b> sin relacionar con esta.');
  has(html, 'data-recur-open>Buscar recurrencia</button>');
  has(html, 'data-recur-none title="Sin recurrencia: no hay otras.">Sin recurrencia</button>');
  assert.equal(openMates(R), 2, 'sin las de su familia');
});

test('la pestaña: ya relacionada, sin «Sin recurrencia»; de otra persona, sin botones', () => {
  const child = recurrenceHtml({ recurrence: { ...R, parent: 'INC9' } });
  has(child, 'Es recurrencia de <b>INC9</b>.');
  has(child, 'data-recur-open');
  assert.doesNotMatch(child, /data-recur-none/);
  has(recurrenceHtml({ recurrence: { ...R, children: ['INC7', 'INC8'] } }), 'Es la padre de <b>INC7</b>, <b>INC8</b>.');
  const other = recurrenceHtml({ recurrence: { ...R, editable: false } });
  assert.doesNotMatch(other, /data-recur-open|data-recur-none/);
  has(other, 'Solo se relaciona en una incidencia de tu mesa.');
  has(recurrenceHtml({ recurrence: { ...R, by: 'module', value: 'PACKING', method: { by: 'module', value: 'PACKING' } }, sisu: true }), 'del módulo <b>PACKING</b> · SISU');
});

test('la ventana: filtros con el del método por defecto, las que los cumplen con su casilla y Relacionar apagado', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R });
  has(html, '<form class="iss-act-form rc" data-recur-form novalidate>');
  has(html, 'data-act-cancel>Cancelar</button><h3>Buscar recurrencia</h3><span>INC1</span>');
  assert.match(pickerOf(html, SEARCH_FIELDS.by), /data-pick-opt="center" aria-selected="true">Centro/);
  assert.match(pickerOf(html, SEARCH_FIELDS.value), /data-pick-opt="100" aria-selected="true">100[\s\S]*data-pick-opt="200"/);
  has(html, 'El del método: en SGA, el mismo centro.');
  has(html, 'Abiertas del centro <b class="iss-code">100</b> · SGA <span class="iss-low">· 3</span>');
  has(html, `<input type="checkbox" name="${SEARCH_FIELDS.pick}" value="INC2" />`);
  has(html, 'Texto &lt;INC2&gt;');
  has(html, '<span class="iss-recur-tag">Hija de INC2</span>');
  has(html, `value="INC4" disabled />`);
  has(html, '<span class="iss-recur-tag">Ya relacionada</span>');
  has(html, 'Elige las que son del mismo problema');
  assert.match(html, /type="submit" class="lab-btn primary" disabled>Relacionar</);
});

test('la ventana: las elegidas, marcadas y contadas, también las que estos filtros no enseñan; Relacionar, encendido', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2', 'INC77']) });
  has(html, 'value="INC2" checked />');
  has(html, '2 elegidas: INC2, INC77');
  assert.match(html, /type="submit" class="lab-btn primary">Relacionar</);
  const busy = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2']), busy: true, error: 'Remedy: <no>' });
  assert.match(busy, /disabled>Relacionando…</);
  has(busy, '<p class="iss-act-err">Remedy: &lt;no&gt;</p>');
});

test('la ventana con otro criterio: sus valores, volver al del método y sin resultados, se dice', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: { ...R, by: 'module', value: 'ORDERS', candidates: [] } });
  assert.match(pickerOf(html, SEARCH_FIELDS.value), /data-pick-opt="ORDERS" aria-selected="true">ORDERS/);
  has(html, 'data-recur-reset>Volver al del método · centro 100</button>');
  has(html, 'Ninguna otra abierta con este criterio.');
});
