import { test } from 'node:test';
import assert from 'node:assert/strict';
import { detalleHtml } from '../ayudantes-detalle.js';

const CON_NOTAS = { id: 'INC"2', text: 'PDA <sin> red', notes: 'Falla <b>siempre</b>\ntras el reinicio', reported: '2026-10-02 10:05' };

test('el detalle de una candidata, plegado tras Ver detalle: su resumen entero, el hueco de la nota de apertura del centro, que se traduce al desplegarlo, y cuándo se creó, escapados', () => {
  assert.equal(detalleHtml(CON_NOTAS), `<details class="iss-rec-detail" data-marca="detalle">
        <summary data-marca="ver-detalle">Ver detalle</summary>
        <p>PDA &lt;sin&gt; red</p>
        <p data-traducir="INC&quot;2" data-marca="nota-del-centro"></p>
        <small>Creada el 02/10 10:05</small>
      </details>`);
});

test('sin notas ni fecha, lo dice', () => {
  for (const sinNotas of [{ notes: '' }, { notes: undefined }]) assert.match(detalleHtml({ ...CON_NOTAS, ...sinNotas, reported: '' }), /<p>Sin notas en Remedy\.<\/p>\s*<small>Creada el —<\/small>/);
});
