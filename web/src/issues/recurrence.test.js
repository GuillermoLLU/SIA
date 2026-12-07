import test from 'node:test';
import assert from 'node:assert/strict';
import { recurrenceHtml, SEARCH_FIELDS } from './recurrence.js';

const now = new Date('2026-12-07T10:00:00');
const R = { by: 'center', value: '100', method: { by: 'center', value: '100' }, options: { center: ['100', '200'], module: ['ORDERS', 'PACKING'] },
  parent: null, children: [], candidates: [], note: 'Sin recurrencia: no hay otras.', editable: true };
const has = (html, text) => assert.ok(html.includes(text), `falta: ${text}`);
// el selector de un campo: desde su campo oculto hasta el final de su lista
const pickerOf = (html, name) => { const at = html.indexOf(`name="${name}"`); return html.slice(at, html.indexOf('</ul>', at)); };

test('buscar: por defecto, el criterio del método, con sus dos selectores y el aviso de que es el del método', () => {
  const html = recurrenceHtml({ recurrence: R, now });
  has(html, '<h4 class="iss-sub">Buscar recurrencia</h4>');
  assert.match(pickerOf(html, SEARCH_FIELDS.by), /value="center">[\s\S]*data-pick-opt="center" aria-selected="true">Centro[\s\S]*data-pick-opt="module" aria-selected="false">Módulo/);
  assert.match(pickerOf(html, SEARCH_FIELDS.value), /value="100">[\s\S]*data-pick-opt="100" aria-selected="true">100[\s\S]*data-pick-opt="200"/);
  has(html, '<span>Centro</span>');
  has(html, 'El del método: en SGA, el mismo centro.');
  assert.doesNotMatch(html, /data-recur-reset/);
  has(html, 'Ninguna otra abierta del mismo problema.');
});

test('buscar por otro criterio: sus valores, el origen de la issue y volver al del método', () => {
  const html = recurrenceHtml({ recurrence: { ...R, by: 'module', value: 'ORDERS' }, sisu: false, now });
  has(html, '<span>Módulo</span>');
  assert.match(pickerOf(html, SEARCH_FIELDS.value), /data-pick-opt="ORDERS" aria-selected="true">ORDERS[\s\S]*data-pick-opt="PACKING"/);
  has(html, 'Abiertas del módulo <b>ORDERS</b> · SGA');
  has(html, 'data-recur-reset>Volver al del método · centro 100</button>');
  has(html, 'Ninguna otra abierta con este criterio.');
});

test('en SISU, el del método es el mismo módulo; sin valores por los que buscar, el selector, apagado', () => {
  const sisu = { ...R, by: 'module', value: 'PACKING', method: { by: 'module', value: 'PACKING' }, options: { center: [], module: [] } };
  const html = recurrenceHtml({ recurrence: sisu, sisu: true, now });
  has(html, 'El del método: en SISU, el mismo módulo.');
  has(html, 'Abiertas del módulo <b>PACKING</b> · SISU');
  assert.match(pickerOf(html, SEARCH_FIELDS.value), /<button type="button"[^>]* disabled><span data-pick-label class="pick-ph">Sin valores<\/span>/);
});
