import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveBlocked, noteMeter, localShort } from './resolve-form.js';
import CHECKS from './resolve-form-checks.json' with { type: 'json' };

test('sin las notas del procedimiento en Remedy no se abre el asistente: los puntos, con lo que falta, y el chat', () => {
  const html = resolveBlocked('INC1', CHECKS.diagnosticoConHtml);
  assert.match(html, /role="alertdialog"[\s\S]*<h3 id="rb-title">Aún no se puede resolver<\/h3>\s*<p><b>INC1<\/b><\/p>/);
  assert.match(html, /<li class="ok"><i><svg[\s\S]*?<\/svg><\/i><span>Diagnóstico<\/span><small>28\/10 11:05 · ANA<\/small>/);
  assert.match(html, /<li class="no"><i><svg[\s\S]*?<\/svg><\/i><span>Situación inicial<\/span><small>Falta<\/small>/);
  assert.doesNotMatch(html, /Resolución/);   // se escribe en el asistente, no es un punto previo
  assert.doesNotMatch(html, /proveedor|rb-note/);   // avisar al proveedor es cosa de resolver, no de este aviso
  assert.match(html, /data-resolve-chat>Completar con ayuda de la IA</);
  assert.doesNotMatch(html, /data-act-cancel/);   // se cierra con Escape o fuera
});

test('la hora local, corta', () => assert.equal(localShort(new Date(2026, 0, 5, 7, 3).toISOString()), '05/01 07:03'));

test('la barra de la nota: se llena con lo escrito (quality.js), del color de su nivel', () => {
  assert.match(noteMeter('x'.repeat(125), 'what'), /data-meter="what" data-level="good"[^>]*><div class="rv-meter-bar"><i style="width:50%">/);
  assert.equal(noteMeter('x'.repeat(200)), '<div class="rv-meter" data-meter="note" data-level="good" aria-hidden="true"><div class="rv-meter-bar"><i style="width:50%"></i></div><span>Bien</span></div>');
});
