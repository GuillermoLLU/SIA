import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filaHtml } from '../ayudantes-vista.js';
import { issue } from './ayudantes-puras.js';
import { AHORA } from './constantes.js';

test('la fila de una issue en curso: su criticidad, su centro, su origen, cuánto hace que entró y su texto, escapado', () => {
  assert.equal(filaHtml(issue(), AHORA), `<button class="iss-item" data-id="INC1">
    <span class="iss-line"><span class="iss-sev HIGH">Alta</span><span class="iss-code">100</span><span class="iss-origin">SGA</span><span class="iss-when">hace 2 h</span></span>
    <span class="iss-text">PDA &lt;sin red&gt;</span>
  </button>`);
});

test('sin centro, una raya; de SISU y traspasada, con su origen y su marca', () => {
  const html = filaHtml(issue({ center: '', sisu: true, transferred: { from: 'Ana', at: '2026-10-29T10:30:00', reason: '' } }), AHORA);
  assert.match(html, /<span class="iss-code">—<\/span><span class="iss-origin sisu">SISU<\/span><span class="iss-handed">[^]*<\/span><span class="iss-when">hace 2 h<\/span>/);
});

test('el id y el centro se escapan', () => {
  assert.match(filaHtml(issue({ id: 'INC"1', center: '<b>' }), AHORA), /data-id="INC&quot;1"[^]*<span class="iss-code">&lt;b&gt;<\/span>/);
});

test('recién entrada, cero minutos; de hace días, en días', () => {
  assert.deepEqual([filaHtml(issue({ reported: '2026-10-29 12:00' }), AHORA), filaHtml(issue({ reported: '2026-10-25 12:00' }), AHORA)].map((h) => h.match(/<span class="iss-when">([^<]*)<\/span>/)[1]), ['hace 0 min', 'hace 4 d']);
});
