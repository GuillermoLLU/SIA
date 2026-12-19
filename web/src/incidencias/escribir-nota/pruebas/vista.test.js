import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barraHtml, elegidaHtml } from '../ayudantes-vista.js';

test('la barra: de su issue, interna de serie, sin etiqueta, con el aviso de pública y el de lo que falta escondidos y Enviar encendido', () => {
  const html = barraHtml('INC"1<');
  assert.match(html, /^<form class="nt-form" data-note-form data-issue="INC&quot;1&lt;" data-visibility="internal" data-tag="" novalidate>/);
  assert.match(html, /<p class="nt-public" data-public-hint hidden><svg[^]*<\/svg>La verá el centro cuando SIA envíe por SIGLO; de momento se guarda en SIA como pública.<\/p>/);
  assert.match(html, /<p class="nt-err" data-marca="error-de-la-nota" hidden><\/p>/);
  assert.match(html, /data-vis-pick aria-haspopup="menu" aria-expanded="false" title="Quién la verá"><svg[^]*<\/svg><span>Interna<\/span>/);
  assert.match(html, /data-tag-chip hidden><span data-tag-name><\/span>/);
  assert.match(html, /<textarea name="note" rows="1" placeholder="Escribe una nota…" aria-label="Nota" data-marca="la-nota"><\/textarea>/);
  assert.match(html, /<button type="submit" class="iss-send" aria-label="Enviar" title="Enviar \(Intro\)" data-marca="enviar-la-nota"><svg/);
  assert.doesNotMatch(html, /disabled/);
});

test('el menú de quién la verá: las tres, con su nombre y para quién, la interna elegida', () => {
  const html = barraHtml('INC1');
  assert.deepEqual([...html.matchAll(/data-set-vis="(\w+)" aria-checked="(\w+)"><svg[^]*?<\/svg><b>([^<]+)<\/b><small>([^<]+)<\/small>/g)].map((m) => m.slice(1).join(':')), ['private:false:Privada:Solo tú', 'internal:true:Interna:El equipo', 'public:false:Pública:También el centro']);
});

test('el menú de etiquetas: las once del método, con la de incidente mayor y la de recurrencia, con su nombre y su código, ninguna elegida', () => {
  const html = barraHtml('INC1');
  const opciones = [...html.matchAll(/data-set-tag="([^"]+)" aria-checked="false"><span>([^<]+)<\/span><code>([^<]+)<\/code>/g)].map((m) => m.slice(1));
  assert.equal(opciones.length, 11);
  assert.deepEqual(opciones[0], ['SITUACION INICIAL', 'Situación inicial', 'SITUACION INICIAL']);
  assert.ok(opciones.every(([codigo, , mostrado]) => codigo === mostrado));
});

test('el botón de quién la verá enseña la elegida con su icono', () => {
  assert.match(elegidaHtml('public'), /^<svg[^]*<\/svg><span>Pública<\/span><i class="nt-pick-chev"><svg/);
  assert.match(elegidaHtml('private'), /<span>Privada<\/span>/);
});
