import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloqueadoHtml, buscandoHtml, enlazadoHtml, formularioHtml, marcaHecha, medidorHtml, referenciaHtml } from '../ayudantes-vista.js';
import { DESTINOS } from '../../compartido/constantes-destinos.js';
import { ENCONTRADOS } from './constantes-puras.js';
import { BLOQUEADO, COMPROBADO, GUARDADO, ISSUE, ISSUE_SISU } from './constantes.js';

test('la barra: cuánto cuenta lo escrito en cada campo, del color de su nivel', () => {
  assert.equal(medidorHtml('x'.repeat(200), 'reason'), '<div class="rv-meter" data-meter="reason" data-level="good" aria-hidden="true"><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:50%"></i></div><span>Bien</span></div>');
  assert.equal(medidorHtml('', 'comment'), '<div class="rv-meter" data-meter="comment" data-level="low" aria-hidden="true"><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:0%"></i></div><span>Sin escribir</span></div>');
  assert.match(medidorHtml('x'.repeat(37), 'comment'), /data-level="low"[^>]*><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:15%"><\/i><\/div><span>Muy corta<\/span>/);
  assert.match(medidorHtml('x'.repeat(250), 'comment'), /data-level="ok"[^>]*><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:100%"><\/i><\/div><span>Completa<\/span>/);
  assert.match(medidorHtml('x'.repeat(250), 'sent'), /data-meter="sent" data-level="good"[^>]*><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:63%">/);
  assert.match(medidorHtml('x', 'otro'), /data-meter="otro" data-level="ok"[^>]*><div class="rv-meter-bar"><i data-marca="relleno-del-medidor" style="width:NaN%">/);
});

test('la marca de la nota de partida: quién y cuándo la completó; si se ha cambiado, para restaurarla', () => {
  assert.equal(marcaHecha({ at: '2026-10-28 11:40', who: 'A<b>', text: 'x"y' }, false), '<button type="button" class="rv-done" data-restore-note data-original="x&quot;y" disabled><span data-done><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Se completó el 28/10 11:40 por A&lt;b&gt;</span><span data-restore><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-7.3L3 8"/></svg>Restaurar la nota de A&lt;b&gt;</span></button>');
  assert.match(marcaHecha({ at: '2026-10-28 11:40', who: 'ANA', text: '' }, true), /^<button type="button" class="rv-done changed" data-restore-note data-original=""><span data-done>/);
});

test('el identificador de la incidencia: enlace al ticket si lo hay, todo escapado', () => {
  assert.equal(referenciaHtml('INC<1>', 'https://r/x?a=1&b="2"'), '<a class="rv-id" data-marca="referencia-de-la-issue" href="https://r/x?a=1&amp;b=&quot;2&quot;" target="_blank" rel="noopener" title="Abrir el ticket">INC&lt;1&gt;</a>');
  assert.equal(referenciaHtml('INC<1>', null), '<span class="rv-id" data-marca="referencia-de-la-issue">INC&lt;1&gt;</span>');
  assert.equal(referenciaHtml('INC1', ''), '<span class="rv-id" data-marca="referencia-de-la-issue">INC1</span>');
});

test('sin las notas del método, el aviso: lo que hay con su fecha y autor, lo que falta y el chat', () => {
  const html = bloqueadoHtml('INC<1>', BLOQUEADO);
  assert.match(html, /^<div class="rb" role="alertdialog" aria-labelledby="rb-title">\s*<div class="rb-head" data-marca="cabecera-del-aviso">\s*<span class="rb-icon"><svg[^>]*>[\s\S]*?<\/svg><\/span>\s*<div>\s*<h3 id="rb-title">Aún no se puede escalar<\/h3>\s*<p><b>INC&lt;1&gt;<\/b><\/p>/);
  assert.match(html, /<ul class="rb-list"><li class="no" data-marca="nota-que-falta"><i><svg[^>]*><path d="M7 7l10 10M17 7L7 17"\/><\/svg><\/i><span>Situación inicial<\/span><small>Falta<\/small><\/li><li class="ok" data-marca="nota-escrita"><i><svg[^>]*><path d="M5 12.5l4.5 4.5L19 7.5"\/><\/svg><\/i><span>Recurrencia<\/span><small>28\/10 10:01 · ANA<\/small><\/li>/);
  assert.deepEqual([...html.matchAll(/<li class="(ok|no)" data-marca="nota-(?:escrita|que-falta)">/g)].map(([, estado]) => estado), ['no', 'ok', 'ok', 'ok']);
  assert.match(html, /<footer class="rb-foot">\s*<button type="button" class="lab-btn primary" data-escalate-chat>Completar con ayuda de la IA<\/button>\s*<\/footer>/);
  assert.match(bloqueadoHtml('INC1', { notes: [{ key: 'x', label: 'X', note: { at: '2026-10-28 10:00', who: '<i>', text: '' } }] }), /<small>28\/10 10:00 · &lt;i&gt;<\/small>/);
  assert.match(bloqueadoHtml('INC1', { notes: [] }), /<ul class="rb-list"><\/ul>/);
});

test('mientras busca escalados del mismo problema: el cargador común, solo con su título', () => {
  assert.equal(buscandoHtml(), '<div class="iss-esc-searching" data-marca="buscando-escalados"><div class="ld" data-loader>\n    <h4 class="ld-title" data-loader-title>Buscando escalados del mismo problema</h4>\n    <i class="ld-spin"></i>\n    <ol class="ld-phases" data-phases></ol>\n  </div></div>');
});

test('lo que se dice de la clave escrita: nada si está vacía; correcta (y cómo se guardará), mala o varias', () => {
  assert.deepEqual(['', '  ', undefined].map((texto) => enlazadoHtml(texto)), ['', '', '']);
  assert.equal(enlazadoHtml('SISUPAC-9211'), '<small class="ok" data-marca="ticket-reconocido">Correcto.</small>');
  assert.equal(enlazadoHtml('itd: era-4170'), '<small class="ok" data-marca="ticket-reconocido">Correcto: se guardará como <b>ERA-4170</b>.</small>');
  assert.equal(enlazadoHtml('a"<b>'), '<small class="bad">«A&quot;&lt;B&gt;» no es una clave: PROYECTO-número o INC y 12 dígitos.</small>');
  assert.equal(enlazadoHtml('SISUPAC-1 ERA-2'), '<small class="bad">Hay 2 claves: escribe solo una.</small>');
});

test('el asistente nuevo: su título y su identificador, la barra de pasos de escalar oculta y el primer paso a la vista', () => {
  const html = formularioHtml({ issue: ISSUE, destinos: DESTINOS, encontrados: ENCONTRADOS.map((abierto) => ({ ...abierto, why: ['Mismo centro'] })), comprobado: COMPROBADO, guardado: null, enlace: null });
  assert.match(html, /^<form class="iss-act-form rv iss-esc" data-act-form="escalate" data-step="1" novalidate>\s*<header class="rv-head" data-marca="cabecera-de-escalar"><h3 data-marca="titulo-de-escalar">Escalar incidencia<\/h3><span class="rv-id" data-marca="referencia-de-la-issue">INC1<\/span><\/header>/);
  assert.match(html, /<ol class="rv-steps" data-marca="barra-de-pasos" hidden><li data-step-mark="2"><i>1<\/i><span data-marca="nombre-del-paso">A quién<\/span><\/li><li data-step-mark="3"><i>2<\/i><span data-marca="nombre-del-paso">Motivo<\/span><\/li><li data-step-mark="4"><i>3<\/i><span data-marca="nombre-del-paso">Requisitos<\/span><\/li><li data-step-mark="5" class="last"><i>4<\/i><span data-marca="nombre-del-paso">Resumen<\/span><\/li><li data-step-mark="6" hidden><i>1<\/i><span data-marca="nombre-del-paso">Actualizar escalado<\/span><\/li><\/ol>/);
  assert.match(html, /<input type="hidden" name="step" value="1" \/>\s*<input type="hidden" name="mode" value="escalate" \/>/);
  assert.deepEqual([...html.matchAll(/data-rstep="(\d)"( hidden)?/g)].map(([, n, oculto]) => [n, Boolean(oculto)]), [['1', false], ['6', true], ['2', true], ['3', true], ['4', true], ['5', true]]);
  assert.match(html, /name="linked" value="other" tabindex="-1" aria-hidden="true" \/>[\s\S]*?<input name="linkedOther" class="iss-mono" value="" placeholder="Busca un ticket de Jira: PROYECTO-número o INC…"[^>]*\/>\s*<span data-esc-linked><\/span>/);
  assert.deepEqual([...html.matchAll(/name="linked" value="([^"]+)"( checked)?/g)].map(([, valor, marcada]) => [valor, Boolean(marcada)]), [['other', false], ['SISUPAC-9211', false], ['ITSMECOM-5804475', false]]);
  assert.match(html, /<small class="iss-autosave" data-autosave>El borrador se guarda solo mientras escribes<\/small>/);
  assert.match(html, /<button type="button" class="lab-btn primary rv-next" data-step-next>A quién<\/button>/);
});

test('el asistente parte de la nota de análisis, escapada, como motivo y del comentario con lo nuevo', () => {
  const html = formularioHtml({ issue: ISSUE, destinos: DESTINOS, encontrados: [], comprobado: COMPROBADO, guardado: null, enlace: null });
  assert.match(html, /<fieldset class="iss-esc-open" data-marca="coincidencias">\s*<p class="iss-esc-none">Ningún escalado del mismo problema<\/p>\s*<\/fieldset>/);
  assert.match(html, /name="comment" aria-label="Comentario para el escalado">Nueva incidencia relacionada: INC1 \(centro 100497\)\.\n\nSituación inicial: La PDA 3 no lee\n\nAnálisis: La cola &lt;se llena&gt; al leer un bulto sin etiqueta<\/textarea><div class="rv-meter" data-meter="comment"/);
  assert.match(html, /data-ed="reason"[^>]*>La cola &lt;se llena&gt; al leer un bulto sin etiqueta<\/div><input type="hidden" name="reason" value="La cola &lt;se llena&gt; al leer un bulto sin etiqueta" \/><div class="rv-meter" data-meter="reason" data-level="low"/);
  assert.match(html, /<b>Motivo del escalado<\/b><button type="button" class="rv-done" data-restore-note data-original="La cola &lt;se llena&gt; al leer un bulto sin etiqueta" disabled>/);
  assert.match(html, /data-esc-reqs><section class="iss-field iss-esc-req"><h4 data-marca="apartado-de-requisitos">¿Qué has enviado y por dónde\?<\/h4>/);
  assert.match(html, /<section class="rv-step rv-step-one" data-rstep="5" hidden>[\s\S]*?data-esc-ticket hidden><\/div>\s*<div class="ld" data-loader hidden>/);
});

test('resuelta, se escala por la causa raíz; con enlace, el identificador lleva al ticket', () => {
  const html = formularioHtml({ issue: { ...ISSUE, status: 'RESOLVED', id: 'INC<9>' }, destinos: DESTINOS, encontrados: [], comprobado: COMPROBADO, guardado: null, enlace: 'https://r/9' });
  assert.match(html, /<header class="rv-head" data-marca="cabecera-de-escalar"><h3 data-marca="titulo-de-escalar">Escalar por la causa raíz<\/h3><a class="rv-id" data-marca="referencia-de-la-issue" href="https:\/\/r\/9" target="_blank" rel="noopener" title="Abrir el ticket">INC&lt;9&gt;<\/a><\/header>/);
});

test('si la foto trae el ticket, el asistente se abre para unirla a él: solo el paso del comentario en la barra', () => {
  const html = formularioHtml({ issue: ISSUE_SISU, destinos: DESTINOS, encontrados: ENCONTRADOS.map((abierto) => ({ ...abierto, why: [] })), comprobado: COMPROBADO, guardado: null, enlace: null });
  assert.match(html, /<ol class="rv-steps" data-marca="barra-de-pasos" hidden><li data-step-mark="2" hidden><i>1<\/i><span data-marca="nombre-del-paso">A quién<\/span><\/li><li data-step-mark="3" hidden><i>2<\/i>[\s\S]*?<li data-step-mark="5" hidden><i>4<\/i><span data-marca="nombre-del-paso">Resumen<\/span><\/li><li data-step-mark="6" class="last"><i>1<\/i><span data-marca="nombre-del-paso">Actualizar escalado<\/span><\/li><\/ol>/);
  assert.match(html, /<input type="hidden" name="mode" value="link" \/>/);
  assert.deepEqual([...html.matchAll(/name="linked" value="([^"]+)"( checked)?/g)].map(([, valor, marcada]) => [valor, Boolean(marcada)]), [['other', false], ['SISUPAC-9211', true], ['ITSMECOM-5804475', false]]);
});

test('lo que se dejó escrito vuelve al abrir, tal cual y escapado, con la hora del borrador', () => {
  const html = formularioHtml({ issue: ISSUE, destinos: DESTINOS, encontrados: [], comprobado: COMPROBADO, guardado: { ...GUARDADO, linked: 'other', linkedOther: 'a"<b>', comment: '<c>', reason: 'Mío [imagen1] <r>' }, enlace: null });
  assert.match(html, /name="linked" value="other" tabindex="-1" aria-hidden="true" checked \/>/);
  assert.match(html, /<input name="linkedOther" class="iss-mono" value="a&quot;&lt;b&gt;"[^>]*\/>\s*<span data-esc-linked><small class="bad">«A&quot;&lt;B&gt;» no es una clave/);
  assert.match(html, /name="comment" aria-label="Comentario para el escalado">&lt;c&gt;<\/textarea>/);
  assert.match(html, /data-ed="reason"[^>]*>Mío <span class="rv-chip" data-marca="ficha" contenteditable="false" draggable="true" data-n="1">\[imagen1\]<\/span> &lt;r&gt;<\/div><input type="hidden" name="reason" value="Mío \[imagen1\] &lt;r&gt;" \/>/);
  assert.match(html, /class="rv-done changed" data-restore-note/);
  assert.match(html, /name="dest" value="sisupac" checked \/>/);
  assert.match(html, /<small class="iss-autosave" data-autosave>Borrador guardado \d\d\/10 \d\d:\d\d<\/small>/);
});
