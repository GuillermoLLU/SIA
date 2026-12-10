import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cabeceraDelInforme, tituloDelInforme } from '../ayudantes-cabecera.js';
import { enHora } from './ayudantes-reloj.js';
import { CABECERA, GENERADO } from './constantes.js';

test('el título, para personas: lo que se compara o lo que se mira, y las pestañas en minúscula salvo las siglas', () => {
  assert.equal(tituloDelInforme({ pestanas: ['Resumen', 'Backlog'], frente: ['SISU', 'SGA'], sujeto: 'Indra' }), 'Comparativa SISU vs. SGA: resumen y backlog');
  assert.equal(tituloDelInforme({ pestanas: ['Rendimiento equipos', 'Turnos'], frente: null, sujeto: 'SISU' }), 'SISU: rendimiento equipos y turnos');
  assert.equal(tituloDelInforme({ pestanas: ['Resumen', 'SLA y calidad', 'Uso de la IA'], frente: null, sujeto: 'Indra' }), 'Indra: resumen, SLA y calidad y uso de la IA');
  assert.equal(tituloDelInforme({ pestanas: ['Turnos'], frente: ['ANA', 'LUIS'], sujeto: '' }), 'Comparativa ANA vs. LUIS: turnos');
  assert.equal(tituloDelInforme({ pestanas: ['turnos'], frente: null, sujeto: '' }), 'Turnos');
});

test('las pestañas del título, como en una frase: una sola, dos con «y» y más con comas y «y»', () => {
  assert.deepEqual([[], ['a'], ['a', 'b'], ['a', 'b', 'c']].map((pestanas) => tituloDelInforme({ pestanas, frente: null, sujeto: 'X' })), ['X: ', 'X: a', 'X: a y b', 'X: a, b y c']);
});

test('la cabecera: el título y, en filas, la vista, la pestaña, el periodo, lo que se mira, sin filtros, los datos y cuándo se generó', () => {
  const html = enHora(GENERADO, () => cabeceraDelInforme('Indra: <resumen>', CABECERA));
  assert.equal(html, '<header class="mt-rep-head"><h1>Indra: &lt;resumen&gt;</h1><dl><dt>Vista</dt><dd>Servicio</dd><dt>Pestaña</dt><dd>Resumen</dd><dt>Periodo</dt><dd>01/11/2026 – 20/11/2026</dd><dt>Se mira</dt><dd>Indra</dd><dt>Filtros</dt><dd>Ninguno</dd><dt>Datos</dt><dd>Datos desde el 01/11/2026</dd><dt>Generado</dt><dd>20/11/2026 09:05</dd></dl></header>');
});

test('comparando: las pestañas numeradas, los dos lados, la otra comparación y los filtros escapados', () => {
  const html = enHora(GENERADO, () => cabeceraDelInforme('t', { ...CABECERA, pestanas: ['Rendimiento equipos', 'Turnos'], lados: ['ANA', 'LUIS'], comparando: 'SISU frente a SGA', filtros: ['Prioridad: Alta', 'Búsqueda: <x>'] }));
  assert.match(html, /<dt>Pestañas<\/dt><dd>1\. Rendimiento equipos, 2\. Turnos<\/dd>/);
  assert.match(html, /<dt>Comparando<\/dt><dd>ANA frente a LUIS<\/dd><dt>Comparando<\/dt><dd>SISU frente a SGA<\/dd>/);
  assert.match(html, /<dd>Prioridad: Alta · Búsqueda: &lt;x&gt;<\/dd>/);
});

test('la hora de Generado, con dos cifras en el día, el mes, la hora y los minutos', () => {
  assert.match(enHora(new Date(2026, 0, 5, 7, 3), () => cabeceraDelInforme('t', CABECERA)), /<dt>Generado<\/dt><dd>05\/01\/2026 07:03<\/dd>/);
});
