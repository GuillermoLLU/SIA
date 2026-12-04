import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criticidadHtml, origenHtml, traspasadaHtml } from '../ayudantes-piezas.js';
import { INFO } from '../constantes-iconos.js';
import { TRASPASO } from './constantes.js';

test('la criticidad, con su nombre y su clase; una que no se conoce, tal cual; escapada', () => {
  assert.deepEqual([criticidadHtml('CRITICAL'), criticidadHtml('LOW'), criticidadHtml('RARA'), criticidadHtml('<b>')], [
    '<span class="iss-sev CRITICAL">Crítica</span>',
    '<span class="iss-sev LOW">Baja</span>',
    '<span class="iss-sev RARA">RARA</span>',
    '<span class="iss-sev &lt;b&gt;">&lt;b&gt;</span>',
  ]);
});

test('el origen: SISU si la issue es de SISU; si no, SGA', () => {
  assert.deepEqual([origenHtml({ sisu: true }), origenHtml({ sisu: false }), origenHtml({})], [
    '<span class="iss-origin sisu">SISU</span>',
    '<span class="iss-origin">SGA</span>',
    '<span class="iss-origin">SGA</span>',
  ]);
});

test('traspasada: la marca y, en el icono, quién, cuándo y por qué, escapado', () => {
  assert.equal(traspasadaHtml(TRASPASO), `<span class="iss-handed"><span class="iss-tag-handed">Traspasada</span><span class="iss-tip" data-marca="traspaso" tabindex="0" aria-label="De Luis &lt;x&gt;: Es de &lt;tu&gt; centro.">${INFO}<span class="iss-tip-box" data-marca="caja-del-traspaso" role="tooltip"><b>Luis &lt;x&gt;</b> te la traspasó el 29/10 10:30<i>Es de &lt;tu&gt; centro.</i></span></span></span>`);
});

test('traspasada sin quién ni por qué: alguien y sin motivo, y sin la caja del motivo', () => {
  const html = traspasadaHtml({ at: '2026-10-29T10:30:00', from: '', reason: '' });
  assert.deepEqual([html.match(/aria-label="([^"]*)"/)[1], html.match(/<b>([^<]*)<\/b>/)[1], /<i>/.test(html)], ['De alguien: sin motivo', 'Alguien', false]);
});

test('sin traspaso (ausente o nulo), nada', () => {
  assert.deepEqual([traspasadaHtml(undefined), traspasadaHtml(null)], ['', '']);
});
