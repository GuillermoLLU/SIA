import { test } from 'node:test';
import assert from 'node:assert/strict';
import { modeloDelCalendario } from '../ayudantes-calendario.js';
import { panelDelPeriodo } from '../ayudantes-panel.js';
import { AHORA } from './constantes.js';

test('la cabecera dice el periodo y sus días, y cada lado, su nombre y su fecha', () => {
  const h = panelDelPeriodo(modeloDelCalendario(AHORA), { from: 72, to: 74 });
  assert.match(h, /<span class="mt-pp-title">Periodo<\/span><b>01\/01\/2025 – 15\/03\/2026 · 439 días<\/b>/);
  assert.match(h, /<p class="mt-pp-title">Desde<\/p>\s*<b class="mt-side-date">01\/01\/2025<\/b>/);
  assert.match(h, /<p class="mt-pp-title">Hasta<\/p>\s*<b class="mt-side-date">15\/03\/2026<\/b>/);
  assert.match(h, /<span>L<\/span><span>M<\/span><span>X<\/span><span>J<\/span><span>V<\/span><span>S<\/span><span>D<\/span>/);
});

test('los meses: el elegido, sólido; el que se enseña tras cambiar de año, con borde; lo que no ha llegado, apagado', () => {
  const h = panelDelPeriodo(modeloDelCalendario(AHORA), { from: 48, to: 74 });
  assert.match(h, /data-pick-month="from:48" class="mt-shown" >ene</);
  assert.match(h, /data-pick-month="from:49" class="" >feb</);
  assert.match(h, /data-pick-month="to:74" class="mt-edge" >mar</);
  assert.match(h, /data-pick-month="to:73" class="" >feb</);
  assert.match(h, /data-pick-month="to:75" class="" disabled>abr</);
  assert.match(h, /<b>2024<\/b>/);
  assert.match(h, /<b>2026<\/b>/);
});

test('el año: no se puede ir antes de 2020 ni después del de hoy', () => {
  const h = panelDelPeriodo(modeloDelCalendario(AHORA), { from: 0, to: 74 });
  assert.match(h, /data-year="from:-1" aria-label="Año anterior" disabled>/);
  assert.match(h, /data-pick-month="from:0" class="mt-shown" >ene</);
  assert.match(h, /data-pick-day="from:0" class="" >1</);
  assert.match(h, /data-year="to:1" aria-label="Año siguiente" disabled>/);
  const otro = panelDelPeriodo(modeloDelCalendario(AHORA), { from: 12, to: 60 });
  assert.match(otro, /data-year="from:-1" aria-label="Año anterior" >/);
  assert.match(otro, /data-year="to:1" aria-label="Año siguiente" >/);
});

test('en enero, el año pasado aún deja ir al siguiente y el de hoy ya no; su último mes es el único que se puede elegir', () => {
  const h = panelDelPeriodo(modeloDelCalendario(new Date('2026-01-10T08:00:00Z')), { from: 60, to: 72 });
  assert.match(h, /data-year="from:1" aria-label="Año siguiente" >/);
  assert.match(h, /data-year="to:1" aria-label="Año siguiente" disabled>/);
  assert.match(h, /data-pick-month="to:72" class="mt-edge" >ene</);
  assert.match(h, /data-pick-month="to:73" class="" disabled>feb</);
});

test('los días: el periodo en tinte, sus extremos sólidos, hoy subrayado y lo que no ha llegado, apagado', () => {
  const h = panelDelPeriodo(modeloDelCalendario(AHORA), { from: 71, to: 74 });
  assert.match(h, /data-pick-day="from:3155040" class="mt-in" >31</);
  assert.match(h, /data-pick-day="to:3241440" class="mt-in" >1</);
  assert.match(h, /data-pick-day="to:3261600" class="mt-in mt-edge mt-today" >15</);
  assert.match(h, /data-pick-day="to:3263040" class="" disabled>16</);
  assert.equal((h.match(/data-pick-day="to:/g) || []).length, 31);
  assert.equal((h.match(/data-pick-day="from:/g) || []).length, 31);
});

test('el primer día del periodo, sólido y en tinte', () => {
  const h = panelDelPeriodo(modeloDelCalendario(AHORA), { from: 60, to: 73 });
  assert.match(h, /data-pick-day="from:2630880" class="mt-in mt-edge" >1</);
  assert.equal((h.match(/data-pick-day="to:/g) || []).length, 28);
});

test('cada mes empieza en su día de la semana: huecos antes del día 1', () => {
  assert.equal((panelDelPeriodo(modeloDelCalendario(AHORA), { from: 60, to: 74 }).match(/<span><\/span>/g) || []).length, 8);
  assert.equal((panelDelPeriodo(modeloDelCalendario(AHORA), { from: 68, to: 68 }).match(/<span><\/span>/g) || []).length, 0);
});
