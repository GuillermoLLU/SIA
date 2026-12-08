import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaHtml } from '../ayudantes-vista.js';
import { issue } from './ayudantes.js';
import { AHORA } from './constantes.js';

test('plegada, el resumen: criticidad, origen, centro y número de Remedy; desplegada, el título y la flecha', () => {
  const html = tarjetaHtml(issue(), AHORA);
  assert.match(html, /^<section class="iss-card iss-keys" aria-label="Datos clave">\s*<button type="button" class="iss-keys-toggle" data-keys-toggle aria-expanded="true" title="Plegar o desplegar los datos">\s*<span class="iss-keys-title">Datos de la issue<\/span>/);
  assert.match(html, /<span class="iss-keys-sum"><span><i>Crit\.<\/i><b class="k-sev HIGH">Alta<\/b><\/span><span><i>Origen<\/i><b class="k-origin">SGA<\/b><\/span><span><i>Centro<\/i><b class="iss-code">100<\/b><\/span><span><i>Remedy<\/i><b>INC7<\/b><\/span><\/span>\s*<svg class="iss-keys-chev"/);
});

test('la rejilla empieza por el estado, desde cuándo, y sigue con criticidad, origen, centro, Remedy, creada, categorización, ticket de proveedor, abierta y último movimiento', () => {
  const html = tarjetaHtml(issue(), AHORA);
  assert.match(html, /<div class="iss-keys-grid">\s*<div class="k-status"><span>Estado<\/span><b>Asignada<\/b><small>desde el 29\/10 09:05<\/small><\/div>\s*<div class="k-sev HIGH"><span>Criticidad<\/span><b>Alta<\/b><small>&nbsp;<\/small><\/div>/);
  assert.match(html, /<div class="k-link"><span>Remedy<\/span><b>—<\/b><small>INC7<\/small><\/div>/);
  assert.match(html, /<div class="k-created"><span>Creada<\/span><b>29\/10 09:00<\/b><small>hace 3 h<\/small><\/div>/);
  assert.match(html, /<small>hace 3 h<\/small><\/div>\s*<div class="k-category"><span>Categorización<\/span><b>Sin categorizar<\/b><small>&nbsp;<\/small><\/div>\s*<div class="k-vendor"><span>Ticket de proveedor<\/span><b class="iss-code">—<\/b><small>sin ticket<\/small><\/div>\s*<div class="k-open">/);
  assert.match(html, /<div class="k-open"><span>Abierta<\/span><b>3 h<\/b><small>desde que se creó<\/small><\/div>/);
  assert.match(html, /<div class="k-moved"><span>Último movimiento<\/span><b>hace 30 min<\/b><small>29\/10 11:30<\/small><\/div>/);
});

test('pendiente: a quién espera en lugar de «desde el»; priorizada por negocio, de SISU y con enlace a Remedy', () => {
  const html = tarjetaHtml(issue({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', prio: true, sisu: true, link: 'https://remedy/INC7?a=1&b=2'}), AHORA);
  assert.match(html, /<b>Pendiente<\/b><small>Proveedor · 29\/10 09:05<\/small>/);
  assert.match(html, /<small>priorizada por negocio<\/small>/);
  assert.match(html, /<b class="k-origin sisu">SISU<\/b>[^]*<div class="k-origin sisu"><span>Origen<\/span><b>SISU<\/b>/);
  assert.match(html, /<b><a href="https:\/\/remedy\/INC7\?a=1&amp;b=2" target="_blank" rel="noopener">Abrir ↗<\/a><\/b>/);
});

test('sin centro, una raya; una criticidad que no se conoce, tal cual; sin último movimiento, rayas', () => {
  const html = tarjetaHtml(issue({ center: '', priority: 'URGENT', modified: '' }), AHORA);
  assert.match(html, /<b class="k-sev URGENT">URGENT<\/b>[^]*<b class="iss-code">—<\/b>/);
  assert.match(html, /<div class="k-moved"><span>Último movimiento<\/span><b>—<\/b><small>—<\/small><\/div>/);
});

test('la categorización: la operacional, con lo que significa al pasar el ratón, y su producto debajo, entero al pasar el ratón', () => {
  const html = tarjetaHtml(issue({ categorization: { product: ['AYS BR', 'ECOM', 'PACK'], productName: 'GESTION <x>', operational: 'TEC' } }), AHORA);
  assert.match(html, /<div class="k-category"><span>Categorización<\/span><b title="TEC: Falta o error en la información que se necesita recibir de TEC\.">TEC<\/b><small title="GESTION &lt;x&gt;">GESTION &lt;x&gt;<\/small><\/div>/);
});

test('una operacional que no se conoce, sin significado; sin producto, nada debajo', () => {
  assert.match(tarjetaHtml(issue({ categorization: { product: ['', '', ''], productName: '', operational: 'RARA "x"' } }), AHORA), /<b title="RARA &quot;x&quot;">RARA &quot;x&quot;<\/b><small>&nbsp;<\/small>/);
});

test('el ticket de proveedor, tal cual y entero al pasar el ratón', () => {
  assert.match(tarjetaHtml(issue({ vendorTicket: 'ITD: SISUPAC-1 <y>' }), AHORA), /<div class="k-vendor"><span>Ticket de proveedor<\/span><b class="iss-code" title="ITD: SISUPAC-1 &lt;y&gt;">ITD: SISUPAC-1 &lt;y&gt;<\/b><small>&nbsp;<\/small><\/div>/);
});
