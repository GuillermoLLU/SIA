import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DETALLE_MS } from '../constantes.js';
import { avanzar, montar, pulsar, textoDe } from './ayudantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('«Ver detalle» abre el detalle del ticket sobre el listado, con el foco en volver; volver lo cierra y devuelve el foco a su botón', async (t) => {
  const { f } = await montar(t);
  const caja = f().querySelector('[data-esc-detail]');
  const boton = f().querySelector('[data-ticket-detail="SISUPAC-9211"]');
  const ver = await pulsar(boton);
  assert.deepEqual([ver.defaultPrevented, caja.hidden, caja.getAttribute('aria-label'), textoDe(caja.querySelector(conMarca('titulo-del-detalle'))), f().classList.contains('detailing'), document.activeElement, [...f().children].filter((hijo) => hijo.inert).length, caja.inert], [true, false, 'Detalle de SISUPAC-9211', 'Lentitud RFID en packing', true, caja.querySelector('[data-detail-back]'), f().children.length - 1, false]);
  await pulsar(caja.querySelector('[data-detail-back]'));
  assert.deepEqual([caja.hidden, caja.classList.contains('leaving'), f().classList.contains('detailing'), [...f().children].some((hijo) => hijo.inert), document.activeElement], [false, true, false, false, boton]);
  await pulsar(caja.querySelector('[data-detail-back]'));
  await avanzar(t, DETALLE_MS - 1);
  assert.deepEqual([caja.hidden, caja.classList.contains('leaving')], [false, true]);
  await avanzar(t, 1);
  assert.deepEqual([caja.hidden, caja.classList.contains('leaving'), caja.innerHTML], [true, false, '']);
});

test('abrir otro detalle mientras el anterior se va lo deja a la vista; abrirlo con uno ya abierto lo cambia', async (t) => {
  const { f, escalador } = await montar(t);
  const caja = f().querySelector('[data-esc-detail]');
  await pulsar(f().querySelector('[data-ticket-detail="ITSMECOM-5804475"]'));
  await pulsar(caja.querySelector('[data-detail-back]'));
  await pulsar(f().querySelector('[data-ticket-detail="SISUPAC-9211"]'));
  await avanzar(t, DETALLE_MS);
  assert.deepEqual([caja.hidden, caja.classList.contains('leaving'), caja.dataset.ticket], [false, false, 'SISUPAC-9211']);
  await pulsar(f().querySelector('[data-ticket-detail="ITSMECOM-5804475"]'));
  assert.deepEqual([caja.dataset.ticket, textoDe(caja.querySelector(conMarca('titulo-del-detalle'))), document.activeElement], ['ITSMECOM-5804475', 'Error aleatorio en el proceso de returns', caja.querySelector('[data-detail-back]')]);
  escalador.cerrar();
  assert.equal(caja.hidden, false);
});

test('cerrar la ventana mientras se va el detalle para su salida', async (t) => {
  const { f, escalador } = await montar(t);
  const caja = f().querySelector('[data-esc-detail]');
  await pulsar(f().querySelector('[data-ticket-detail="SISUPAC-9211"]'));
  await pulsar(caja.querySelector('[data-detail-back]'));
  escalador.cerrar();
  await avanzar(t, DETALLE_MS);
  assert.deepEqual([caja.hidden, caja.classList.contains('leaving')], [false, true]);
});
