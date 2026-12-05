import { test } from 'node:test';
import assert from 'node:assert/strict';
import { traspasadaHtml } from '../../compartido/ayudantes-piezas.js';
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

test('traspasada: la fila lleva la marca de traspasada del compartido, detrás del origen y antes de cuánto hace', () => {
  assert.ok(filaHtml(otra({ transferred: TRASPASO }), AHORA).includes(`<span class="iss-origin">SGA</span>${traspasadaHtml(TRASPASO)}<span class="iss-when">`));
});
