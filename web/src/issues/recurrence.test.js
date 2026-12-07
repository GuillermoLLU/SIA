import test from 'node:test';
import assert from 'node:assert/strict';
import { recurrenceHtml, recurrenceModalHtml, openMates, filtersText, SEARCH_FIELDS } from './recurrence.js';

const cand = (id, o = {}) => ({ id, center: '100', centerName: 'BR-SAO PAULO', module: 'EPAC', text: `Texto <${id}>`, priority: 'HIGH', status: 'ASSIGNED',
  reported: '2026-10-01 09:00', parent: null, children: [], root: id, inFamily: false, ...o });
const OPTIONS = { center: [{ code: '100', name: 'BR-SAO PAULO' }, { code: '200', name: 'PL-STRYKOW' }], module: ['EPAC', 'ORDERS'] };
const METHOD = { center: '100', module: '' };
const R = { filters: METHOD, method: METHOD, options: OPTIONS, centerName: 'BR-SAO PAULO', parent: null, children: [],
  candidates: [cand('INC2'), cand('INC3', { parent: 'INC2', root: 'INC2' }), cand('INC4', { inFamily: true })], note: 'Sin recurrencia: no hay otras.', editable: true };
const ISSUE = { id: 'INC1', sisu: false };
const has = (html, text) => assert.ok(html.includes(text), `falta: ${text}`);
// el selector de un campo: desde su campo oculto hasta el final de su lista
const pickerOf = (html, name) => { const at = html.indexOf(`name="${name}"`); return html.slice(at, html.indexOf('</ul>', at)); };

test('filtersText: el centro por su nombre y el módulo; sin filtros, todos los centros', () => {
  assert.equal(filtersText(METHOD, OPTIONS), 'del centro BR-SAO PAULO');
  assert.equal(filtersText({ center: '200', module: 'EPAC' }, OPTIONS), 'del centro PL-STRYKOW · módulo EPAC');
  assert.equal(filtersText({ center: '', module: 'EPAC' }, OPTIONS), 'de todos los centros · módulo EPAC');
  assert.equal(filtersText({ center: '999', module: '' }, OPTIONS), 'del centro 999', 'sin nombre, el código');
});

test('la pestaña: lo que hay en Remedy, cuántas sin relacionar con los filtros del método (el centro, por su nombre) y los botones', () => {
  const html = recurrenceHtml({ recurrence: R });
  has(html, '<p class="iss-recur-state">Sin relacionar.</p>');
  has(html, 'Abiertas del centro BR-SAO PAULO · SGA, los filtros del método: <b>2</b> sin relacionar con esta.');
  has(html, 'data-recur-open>Buscar recurrencia</button>');
  has(html, 'data-recur-none title="Sin recurrencia: no hay otras.">Sin recurrencia</button>');
  assert.equal(openMates(R), 2, 'sin las de su familia');
});

test('la pestaña: ya relacionada, sin «Sin recurrencia»; de otra persona, sin botones', () => {
  const child = recurrenceHtml({ recurrence: { ...R, parent: 'INC9' } });
  has(child, 'Es recurrencia de <b>INC9</b>.');
  assert.doesNotMatch(child, /data-recur-none/);
  has(recurrenceHtml({ recurrence: { ...R, children: ['INC7', 'INC8'] } }), 'Es la padre de <b>INC7</b>, <b>INC8</b>.');
  const other = recurrenceHtml({ recurrence: { ...R, editable: false } });
  assert.doesNotMatch(other, /data-recur-open|data-recur-none/);
  has(other, 'Solo se relaciona en una incidencia de tu mesa.');
});

test('la ventana: el formato de la de Escalar, con su título y el número de la incidencia', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R });
  has(html, '<form class="iss-act-form rv iss-esc rc" data-recur-form novalidate>');
  has(html, '<header class="rv-head"><h3>Buscar recurrencia</h3><span class="rv-id">INC1</span></header>');
  has(html, '<div class="rv-cap"><b>Incidencias abiertas que pueden ser del mismo problema</b><small class="iss-esc-from">3 · del centro BR-SAO PAULO · SGA</small>');
  has(html, 'data-act-cancel>Cancelar</button>');
  assert.match(html, /type="submit" class="lab-btn primary rv-next" disabled>Relacionar</);
  has(html, 'Marca las que son del mismo problema');
});

test('la ventana: un filtro de centro (con su nombre) y otro de módulo, con «Todos», y los del método por defecto', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R });
  const center = pickerOf(html, SEARCH_FIELDS.center);
  assert.match(center, /value="100">[\s\S]*data-pick-opt="" aria-selected="false">Todos los centros[\s\S]*data-pick-opt="100" aria-selected="true" title="100">BR-SAO PAULO[\s\S]*data-pick-opt="200"[^>]*>PL-STRYKOW/);
  assert.match(pickerOf(html, SEARCH_FIELDS.module), /value="">[\s\S]*data-pick-opt="" aria-selected="true">Todos los módulos[\s\S]*data-pick-opt="EPAC"[\s\S]*data-pick-opt="ORDERS"/);
  has(html, '<small class="rc-default">Los del método</small>');
  const changed = recurrenceModalHtml({ issue: ISSUE, search: { ...R, filters: { center: '', module: 'ORDERS' }, candidates: [] } });
  has(changed, 'data-recur-reset>Volver a los del método</button>');
  has(changed, '0 · de todos los centros · módulo ORDERS · SGA');
  has(changed, 'Ninguna otra abierta con estos filtros');
});

test('la ventana: las tarjetas, con el centro por su nombre, el módulo, la criticidad y la familia; la de su familia, apagada', () => {
  const html = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2', 'INC77']) });
  has(html, `<input type="checkbox" class="iss-sr" name="${SEARCH_FIELDS.pick}" value="INC2" checked />`);
  has(html, '<span><b class="iss-mono">INC2</b> · BR-SAO PAULO · EPAC</span>');
  has(html, '<small>Texto &lt;INC2&gt; · abierta el ');
  has(html, '<small>Alta · Hija de INC2</small>');
  has(html, '<label class="iss-esc-card rc-card off">');
  has(html, 'value="INC4" disabled />');
  has(html, 'Alta · Ya relacionada con esta');
  has(html, '2 elegidas: INC2, INC77 · la padre será la que nació primero');
  assert.match(html, /type="submit" class="lab-btn primary rv-next">Relacionar</);
  const busy = recurrenceModalHtml({ issue: ISSUE, search: R, picked: new Set(['INC2']), busy: true, error: 'Remedy: <no>' });
  assert.match(busy, /disabled>Relacionando…</);
  has(busy, '<p class="iss-act-err">Remedy: &lt;no&gt;</p>');
});
