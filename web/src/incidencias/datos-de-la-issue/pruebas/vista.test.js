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

test('la rejilla empieza por el estado, desde cuándo, y sigue con la criticidad, que se pulsa para cambiarla, origen, centro, Remedy, creada, asignada, abierta y último movimiento', () => {
  const html = tarjetaHtml(issue(), AHORA);
  assert.match(html, /<div class="iss-keys-grid">\s*<div class="k-status"><span>Estado<\/span><b>Asignada<\/b><small>desde el 29\/10 09:05<\/small><\/div>\s*<button type="button" class="k-sev k-sev-btn HIGH" data-marca="cambiar-criticidad" title="Cambiar la criticidad"><span>Criticidad<\/span><b>Alta<\/b><small>&nbsp;<\/small><\/button>/);
  assert.match(html, /<div class="k-link"><span>Remedy<\/span><b>—<\/b><small>INC7<\/small><\/div>/);
  assert.match(html, /<div class="k-created"><span>Creada<\/span><b>29\/10 09:00<\/b><small>hace 3 h<\/small><\/div>/);
  assert.match(html, /<div class="k-claimed"><span>Asignada<\/span><b>—<\/b><small>nadie la ha cogido en SIA<\/small><\/div>/);
  assert.match(html, /<div class="k-open"><span>Abierta<\/span><b>3 h<\/b><small>desde que se creó<\/small><\/div>/);
  assert.match(html, /<div class="k-moved"><span>Último movimiento<\/span><b>hace 30 min<\/b><small>29\/10 11:30<\/small><\/div>/);
});

test('pendiente: a quién espera en lugar de «desde el»; priorizada por negocio, de SISU, con enlace a Remedy y cogida en SIA', () => {
  const html = tarjetaHtml(issue({ status: 'PENDING', reason: 'THIRD_PARTY_VENDOR_ACTION_REQD', prio: true, sisu: true, link: 'https://remedy/INC7?a=1&b=2', claimedBy: { name: 'Ana <x>', at: '2026-10-29T10:30:00' } }), AHORA);
  assert.match(html, /<b>Pendiente<\/b><small>Proveedor · 29\/10 09:05<\/small>/);
  assert.match(html, /<small>priorizada por negocio<\/small>/);
  assert.match(html, /<b class="k-origin sisu">SISU<\/b>[^]*<div class="k-origin sisu"><span>Origen<\/span><b>SISU<\/b>/);
  assert.match(html, /<b><a href="https:\/\/remedy\/INC7\?a=1&amp;b=2" target="_blank" rel="noopener">Abrir ↗<\/a><\/b>/);
  assert.match(html, /<div class="k-claimed"><span>Asignada<\/span><b>29\/10 10:30<\/b><small>en SIA, Ana &lt;x&gt;<\/small><\/div>/);
});

test('sin centro, una raya; una criticidad que no se conoce, tal cual; cogida sin hora y sin último movimiento, rayas', () => {
  const html = tarjetaHtml(issue({ center: '', priority: 'URGENT', modified: '', claimedBy: { name: 'Ana' } }), AHORA);
  assert.match(html, /<b class="k-sev URGENT">URGENT<\/b>[^]*<b class="iss-code">—<\/b>/);
  assert.match(html, /<div class="k-claimed"><span>Asignada<\/span><b>—<\/b><small>en SIA, Ana<\/small><\/div>/);
  assert.match(html, /<div class="k-moved"><span>Último movimiento<\/span><b>—<\/b><small>—<\/small><\/div>/);
});
