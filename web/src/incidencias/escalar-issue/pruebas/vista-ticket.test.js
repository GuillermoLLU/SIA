import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detalleHtml, fasesDeCierreHtml, fasesDelBorradorHtml, finHtml, ticketHtml } from '../ayudantes-vista-ticket.js';
import { DESTINOS } from '../../compartido/constantes-destinos.js';
import { TICKETS_ABIERTOS } from '../constantes-catalogo.js';
import { fasesDe, filasDelTicket } from './ayudantes-puras.js';
import { DETALLE_RARO, DETALLE_VACIO, FICHEROS, SIN_RECURRENCIA } from './constantes-puras.js';
import { ANALISIS, BLOQUEADO, COMPROBADO, ISSUE } from './constantes.js';

test('el detalle de un ticket sugerido: volver al listado, el título y la clave; sus datos, lo que dice y quién espera', () => {
  const html = detalleHtml(TICKETS_ABIERTOS[0], DESTINOS);
  assert.match(html, /^<header class="iss-esc-detail-h">\s*<button type="button" class="lab-btn iss-esc-detail-back" data-detail-back><svg[\s\S]*?<\/svg>Volver al listado<\/button>\s*<h3 data-marca="titulo-del-detalle">Lentitud RFID en packing<\/h3>\s*<b class="iss-mono">SISUPAC-9211<\/b>\s*<\/header>/);
  assert.deepEqual([...html.matchAll(/<dt>([^<]+)<\/dt><dd>(.*?)<\/dd>/g)].map(([, dato, valor]) => [dato, valor]), [
    ['Estado', '<span class="iss-esc-state">En curso</span>'], ['Prioridad', 'Muy importante'], ['Equipo', 'SISUPAC · N3 SISU'], ['Abierto', '27/10 09:12'], ['Último movimiento', '29/10 11:40'], ['Esperando', '5 incidencias'],
  ]);
  assert.match(html, /<section class="iss-esc-detail-sec"><h4>Descripción<\/h4><p>Desde el 27\/10 los lectores RFID/);
  assert.match(html, /<section class="iss-esc-detail-sec"><h4>Último comentario<\/h4><p><small>Equipo SISUPAC · 29\/10 11:40<\/small>Identificado un bloqueo/);
  assert.equal((html.match(/<li><span class="iss-mono">INC\d{12}<\/span> · \d+<\/li>/g) ?? []).length, 5);
});

test('en el detalle todo va escapado; lo que no se sabe, con una raya', () => {
  const html = detalleHtml(DETALLE_RARO, DESTINOS);
  assert.match(html, /<h3 data-marca="titulo-del-detalle">A &lt;b&gt;<\/h3>\s*<b class="iss-mono">T&amp;1<\/b>/);
  assert.deepEqual([...html.matchAll(/<dt>([^<]+)<\/dt><dd>(.*?)<\/dd>/g)].map(([, dato, valor]) => [dato, valor]), [
    ['Estado', '<span class="iss-esc-state">&lt;s&gt;</span>'], ['Prioridad', '&lt;P&gt;'], ['Equipo', '—'], ['Abierto', '—'], ['Último movimiento', '—'], ['Esperando', '1 incidencia'],
  ]);
  assert.match(html, /<h4>Descripción<\/h4><p>x &lt; y<\/p>/);
  assert.match(html, /<h4>Último comentario<\/h4><p><small>&lt;by&gt; · 29\/10 11:40<\/small>&lt;t&gt;<\/p>/);
  assert.match(html, /<ul class="iss-esc-waiting"><li><span class="iss-mono">&lt;i&gt;<\/span> · &lt;c&gt;<\/li><\/ul>/);
});

test('un ticket sin estado, prioridad, descripción, comentarios ni incidencias esperando', () => {
  const html = detalleHtml(DETALLE_VACIO, DESTINOS);
  assert.deepEqual([...html.matchAll(/<dt>([^<]+)<\/dt><dd>(.*?)<\/dd>/g)].map(([, , valor]) => valor), ['<span class="iss-esc-state">—</span>', '—', 'SISUPAC · N3 SISU', '27/10 09:12', '29/10 11:40', '0 incidencias']);
  assert.doesNotMatch(html, /Descripción|Incidencias esperando/);
  assert.match(html, /<h4>Último comentario<\/h4><p class="iss-esc-none-text">Aún sin comentarios\.<\/p><\/section>\s*$/);
});

test('las fases al redactar el borrador: unificar los archivos solo si los hay', () => {
  assert.equal(fasesDelBorradorHtml(false), '<li data-phase="0"><i></i>Leyendo todo lo que has escrito</li><li data-phase="1"><i></i>Formateando y mejorando el texto</li><li data-phase="2"><i></i>Preparando el borrador del escalado</li>');
  assert.deepEqual(fasesDe(fasesDelBorradorHtml(true)), ['Leyendo todo lo que has escrito', 'Formateando y mejorando el texto', 'Unificando archivos', 'Preparando el borrador del escalado']);
});

test('las fases al cerrar: al unir, comentar; al escalar, crear; y avisar al centro y pasar a pendiente, salvo por la causa raíz', () => {
  assert.deepEqual(fasesDe(fasesDeCierreHtml('link', false)), ['Comentando en el escalado', 'Registrando en Remedy', 'Avisando al centro', 'Pasando a Pendiente (proveedor)']);
  assert.deepEqual(fasesDe(fasesDeCierreHtml('link', true)), ['Comentando en el escalado', 'Registrando en Remedy']);
  assert.deepEqual(fasesDe(fasesDeCierreHtml('escalate', false)), ['Creando el escalado', 'Registrando en Remedy', 'Avisando al centro', 'Pasando a Pendiente (proveedor)']);
  assert.deepEqual(fasesDe(fasesDeCierreHtml('escalate', true)), ['Creando el escalado', 'Registrando en Remedy']);
});

test('el borrador del ticket: el destino y su herramienta, la prioridad del Jira, lo escrito, las notas y lo mínimo confirmado, retocable como texto', () => {
  const html = ticketHtml({ mode: 'escalate', dest: 'sisupac', reason: 'Timeouts <8 s>', jiraPriority: 'HIGH', mins: 'logs,form' }, { issue: ISSUE, destinos: DESTINOS, comprobado: COMPROBADO, ficheros: [] });
  assert.match(html, /^<div class="rv-rpanel"><section class="rv-rep rv-rep-mail">\s*<div class="rv-rep-edit" data-marca="borrador-del-ticket" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Borrador del escalado"><h5 data-marca="apartado-del-ticket">Destino<\/h5>/);
  assert.deepEqual(filasDelTicket(html), [
    ['Destino', 'SISUPAC · N3 SISU · Jira de SISUPAC'], ['Prioridad del Jira', 'Muy importante'], ['Título', 'INC1 · PDA &lt;sin&gt; red'], ['Motivo del escalado', 'Timeouts &lt;8 s&gt;'],
    ['Situación inicial', 'La PDA 3 no lee'], ['Recurrencia', 'Primera vez'], ['Análisis', 'La cola &lt;se llena&gt; al leer un bulto sin etiqueta'], ['Antecedentes', 'Pasó en la PDA 2 la semana pasada'], ['Lo mínimo', 'Formulario de SIGLO · Logs'],
  ]);
  assert.match(html, /<\/div>\s*<\/section><\/div>$/);
});

test('el borrador sin ticket que lo deje escrito: sin herramienta, con la evidencia y sin prioridad ni lo mínimo', () => {
  const html = ticketHtml({ mode: 'escalate', dest: 'operaciones', reason: 'x', sent: 'Correo de las 10:12' }, { issue: ISSUE, destinos: DESTINOS, comprobado: COMPROBADO, ficheros: [] });
  assert.deepEqual(filasDelTicket(html).map(([titulo]) => titulo), ['Destino', 'Título', 'Motivo del escalado', 'Situación inicial', 'Recurrencia', 'Análisis', 'Antecedentes', 'Evidencia']);
  assert.deepEqual(filasDelTicket(html)[0], ['Destino', 'Operaciones/Implantaciones · N2 · sin herramienta']);
  assert.deepEqual(filasDelTicket(html).at(-1), ['Evidencia', 'Correo de las 10:12']);
  assert.deepEqual(filasDelTicket(ticketHtml({ dest: 'other', destOther: 'Equipo X', reason: 'x', sent: 's' }, { issue: ISSUE, destinos: DESTINOS, comprobado: COMPROBADO, ficheros: [] }))[0], ['Destino', 'Equipo X · sin herramienta']);
});

test('el borrador a un equipo con incidencia de Remedy: ni prioridad del Jira, ni lo mínimo, ni evidencia', () => {
  const filas = filasDelTicket(ticketHtml({ dest: 'maestros', reason: 'x', jiraPriority: 'BLOCKER' }, { issue: ISSUE, destinos: DESTINOS, comprobado: SIN_RECURRENCIA, ficheros: [] }));
  assert.deepEqual(filas.map(([titulo]) => titulo), ['Destino', 'Título', 'Motivo del escalado', 'Situación inicial', 'Análisis', 'Antecedentes']);
  assert.deepEqual(filas[0], ['Destino', 'Maestros · N2 · incidencia de Remedy']);
});

test('en el borrador, el análisis no se repite si el motivo ya es él, la nota que falta no sale y, sin nada confirmado, se dice', () => {
  const filas = filasDelTicket(ticketHtml({ dest: 'sisupac', reason: `  ${ANALISIS.text} `, jiraPriority: 'BLOCKER' }, { issue: ISSUE, destinos: DESTINOS, comprobado: BLOQUEADO, ficheros: [] }));
  assert.deepEqual(filas.map(([titulo]) => titulo), ['Destino', 'Prioridad del Jira', 'Título', 'Motivo del escalado', 'Recurrencia', 'Antecedentes', 'Lo mínimo']);
  assert.deepEqual([filas[1], filas.at(-1)], [['Prioridad del Jira', 'Bloqueo'], ['Lo mínimo', 'Nada confirmado']]);
});

test('el borrador lleva los archivos adjuntos, con su nombre escapado y su peso', () => {
  const html = ticketHtml({ dest: 'maestros', reason: 'x' }, { issue: ISSUE, destinos: DESTINOS, comprobado: COMPROBADO, ficheros: FICHEROS });
  assert.deepEqual([...html.matchAll(/<div class="rv-rep-att"><i><svg[\s\S]*?<\/svg><\/i><div><b data-marca="adjunto">([^<]+)<\/b><small>([^<]+)<\/small><\/div><\/div>/g)].map(([, nombre, peso]) => [nombre, peso]), [['logs &lt;1&gt;.zip', 'Adjunto · 2 KB'], ['cap&quot;1&quot;.png', 'Adjunto · 1 KB']]);
});

test('al acabar un escalado nuevo: a quién, lo hecho y el ticket para copiarlo, de ejemplo hasta conectar Jira', () => {
  assert.equal(finHtml({ ticket: 'SISUPAC-0000', sample: true }, 'SISUPAC · N3 SISU', 'escalate', false), '<i class="iss-esc-done-ok" aria-hidden="true">✓</i>\n          <h4 data-marca="resultado">Nuevo escalado a SISUPAC · N3 SISU</h4>\n          <p data-marca="lo-hecho">Registrado en Remedy · Pendiente (proveedor) · Centro avisado</p>\n          <div class="iss-esc-ticket"><span>Escalado</span><code data-marca="clave-escalada">SISUPAC-0000</code><button type="button" class="lab-btn" data-copy="SISUPAC-0000">Copiar</button></div>\n          <small data-marca="clave-de-ejemplo">De ejemplo hasta conectar Jira</small>');
  assert.match(finHtml({ ticket: 'T<1>', sample: false }, 'A <b>', 'escalate', true), /<h4 data-marca="resultado">Nuevo escalado a A &lt;b&gt;<\/h4>\s*<p data-marca="lo-hecho">Registrado en Remedy · Sigue Resuelta<\/p>\s*<div class="iss-esc-ticket"><span>Escalado<\/span><code data-marca="clave-escalada">T&lt;1&gt;<\/code><button type="button" class="lab-btn" data-copy="T&lt;1&gt;">Copiar<\/button><\/div>\s*$/);
  assert.match(finHtml(null, 'Operaciones', 'escalate', false), /<h4 data-marca="resultado">Nuevo escalado a Operaciones<\/h4>\s*<p data-marca="lo-hecho">Registrado en Remedy · Pendiente \(proveedor\) · Centro avisado<\/p>\s*$/);
});

test('al acabar de unir: escalado actualizado, comentado en Jira (con el Sandbox) o solo en Remedy, con su clave y sin ejemplo', () => {
  assert.match(finHtml({ ticket: 'X-1', sample: false }, 'X-1', 'link', false), /Anotado en Remedy \(en Jira se comenta solo con el Sandbox\) · Pendiente \(proveedor\) · Centro avisado/);
  const html = finHtml({ ticket: 'SISUPAC-9211', sample: false }, 'SISUPAC-9211', 'link', true, { jira: 'commented' });
  assert.match(html, /<h4 data-marca="resultado">Escalado actualizado<\/h4>\s*<p data-marca="lo-hecho">Comentado en Jira y en Remedy · Sigue Resuelta<\/p>\s*<div class="iss-esc-ticket"><span>Escalado<\/span><code data-marca="clave-escalada">SISUPAC-9211<\/code>/);
  assert.doesNotMatch(html, /De ejemplo/);
});
