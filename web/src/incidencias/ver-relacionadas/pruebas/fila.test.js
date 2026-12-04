import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filaHtml } from '../ayudantes-fila.js';
import { otra } from './ayudantes.js';
import { AHORA, TRASPASO } from './constantes.js';

test('una del mismo centro: se abre por su id, con su criticidad, su centro, su origen, cuánto hace que entró y su texto escapado', () => {
  assert.equal(filaHtml(otra(), AHORA), `<button class="iss-item" data-id="INC8">
    <span class="iss-line"><span class="iss-sev HIGH">Alta</span><span class="iss-code">100</span><span class="iss-origin">SGA</span><span class="iss-when">hace 3 h</span></span>
    <span class="iss-text">Impresora &lt;rota&gt;</span>
  </button>`);
});

test('de SISU, sin centro y con una criticidad que no se conoce: marcada, con raya y tal cual', () => {
  assert.match(filaHtml(otra({ sisu: true, center: '', priority: 'URGENT' }), AHORA), /<span class="iss-sev URGENT">URGENT<\/span><span class="iss-code">—<\/span><span class="iss-origin sisu">SISU<\/span>/);
});

test('traspasada: la marca y, en el icono, quién, cuándo y por qué, escapado; sin quién ni por qué, lo dice', () => {
  const html = filaHtml(otra({ transferred: TRASPASO }), AHORA);
  assert.match(html, /<span class="iss-tag-handed">Traspasada<\/span><span class="iss-tip" data-marca="traspaso" tabindex="0" aria-label="De Luis &lt;x&gt;: Es de &lt;tu&gt; centro\.">/);
  assert.match(html, /<b>Luis &lt;x&gt;<\/b> te la traspasó el 29\/10 10:30<i>Es de &lt;tu&gt; centro\.<\/i><\/span><\/span><\/span><span class="iss-when">/);
  assert.match(filaHtml(otra({ transferred: { from: '', at: TRASPASO.at, reason: null } }), AHORA), /aria-label="De alguien: sin motivo"[^]*<b>Alguien<\/b> te la traspasó el 29\/10 10:30<\/span>/);
});
