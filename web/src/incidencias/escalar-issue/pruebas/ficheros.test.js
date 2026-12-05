import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AUTOGUARDADO_MS } from '../constantes.js';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { arrastre, avanzar, conBorrador, conFicheros, cursorEn, escribir, ficheros, imagen, llamadasA, pasoDe, pegar, pulsar, revocadas } from './ayudantes.js';
import { AL_GUARDAR, CON_FICHAS, EN_EL_MOTIVO, EN_REQUISITOS, GRANDE, MOTIVO, PDF, VACIO } from './constantes-pantalla.js';
import { ISSUE } from './constantes.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';

test('elegir archivos en el motivo: las imágenes entran como fichas al final del texto, con su miniatura; lo demás se lista con su peso', async (t) => {
  const { f, llamadas } = await conBorrador(t, EN_EL_MOTIVO);
  const entrada = f().querySelector('[data-esc-files]');
  conFicheros(entrada, [imagen('uno.png'), PDF, imagen('dos.png')]);
  await asentar();
  assert.deepEqual([f().elements.reason.value, entrada.value, ficheros(f())], ['[imagen1] [imagen2]', '', ['[imagen1]×', '[imagen2]×', 'log.pdf4 KB×']]);
  assert.deepEqual([...f().querySelectorAll('[data-img]')].map((figura) => [figura.dataset.img, figura.querySelector(conMarca('miniatura')).getAttribute('src'), figura.title]), [['1', 'blob:uno.png', 'uno.png · 1 KB. Arrástrala al texto para colocarla'], ['2', 'blob:dos.png', 'dos.png · 1 KB. Arrástrala al texto para colocarla']]);
  await avanzar(t, AUTOGUARDADO_MS);
  assert.deepEqual(llamadasA(llamadas, AL_GUARDAR).map(({ reason }) => reason), ['[imagen1] [imagen2]']);
});

test('una imagen que no se puede ver se lista como un archivo más y suelta su dirección; vacío o enorme, se lista con su peso; sin elegir nada, nada', async (t) => {
  const { f, raiz } = await conBorrador(t, EN_EL_MOTIVO);
  const entrada = f().querySelector('[data-esc-files]');
  conFicheros(entrada, [imagen('rota.png'), VACIO, GRANDE]);
  await asentar();
  assert.deepEqual([f().elements.reason.value, ficheros(f()), revocadas()], ['', ['rota.png1 KB×', 'vacio.txt1 KB×', 'volcado.zip5120 KB×'], ['blob:rota.png']]);
  conFicheros(entrada, []);
  raiz.dispatchEvent(new window.Event('change', { bubbles: true }));
  await asentar();
  assert.equal(ficheros(f()).length, 3);
});

test('quitar una imagen la quita del texto y suelta su dirección; quitar otro archivo solo lo quita de la lista', async (t) => {
  const { f } = await conBorrador(t, EN_EL_MOTIVO);
  escribir(f(), 'Mira ');
  conFicheros(f().querySelector('[data-esc-files]'), [imagen('uno.png'), PDF]);
  await asentar();
  assert.equal(f().elements.reason.value, 'Mira [imagen1]');
  await pulsar(f().querySelector('[data-file-drop="0"]'));
  assert.deepEqual([f().elements.reason.value, f().querySelector(`[data-ed="reason"] ${conMarca('ficha')}`), ficheros(f()), revocadas()], ['Mira', null, ['log.pdf4 KB×'], ['blob:uno.png']]);
  await pulsar(f().querySelector('[data-file-drop="0"]'));
  assert.deepEqual([f().elements.reason.value, ficheros(f()), revocadas()], ['Mira', [], ['blob:uno.png']]);
});

test('pegar una captura en el motivo la pone donde está el cursor; pegar sin archivos, otro archivo o fuera del motivo no hace nada', async (t) => {
  const { f, raiz } = await conBorrador(t, EN_EL_MOTIVO);
  const editor = escribir(f(), 'holamundo');
  cursorEn(editor.firstChild, 4);
  assert.equal(pegar(editor, [imagen('captura.png')]).defaultPrevented, true);
  await asentar();
  assert.equal(f().elements.reason.value, 'hola [imagen1] mundo');
  assert.deepEqual([pegar(editor, []).defaultPrevented, pegar(editor, [PDF]).defaultPrevented, pegar(f().querySelector('[data-esc-dock]'), [imagen()]).defaultPrevented, pegar(raiz, [imagen()]).defaultPrevented], [false, false, false, false]);
  await asentar();
  assert.deepEqual([f().elements.reason.value, ficheros(f())], ['hola [imagen1] mundo', ['[imagen1]×']]);
});

test('arrastrar archivos sobre el motivo lo marca y al soltarlos se añaden; en otro paso ni se marca ni se añaden', async (t) => {
  const { f } = await conBorrador(t, { ...EN_REQUISITOS, step: '3' });
  const muelle = f().querySelector('[data-esc-dock]');
  const encima = arrastre('dragover', muelle);
  assert.deepEqual([encima.defaultPrevented, encima.dataTransfer.dropEffect, f().classList.contains('over')], [true, 'copy', true]);
  arrastre('dragleave', f(), { relacionado: muelle });
  assert.equal(f().classList.contains('over'), true);
  arrastre('dragleave', f(), { relacionado: document.body });
  assert.equal(f().classList.contains('over'), false);
  assert.equal(arrastre('dragover', muelle, { tipos: ['text/plain'] }).defaultPrevented, false);
  arrastre('dragover', muelle);
  assert.equal(arrastre('drop', muelle, { ficheros: [imagen('soltada.png')] }).defaultPrevented, true);
  await asentar();
  assert.deepEqual([f().classList.contains('over'), f().elements.reason.value, ficheros(f())], [false, `${MOTIVO}[imagen1]`, ['[imagen1]×']]);
  await pulsar(f().querySelector('[data-step-next]'));
  const enOtroPaso = arrastre('dragover', f().querySelector('[data-rstep="4"]'));
  arrastre('dragleave', f().querySelector('[data-rstep="4"]'), { relacionado: document.body });
  assert.deepEqual([pasoDe(f()), enOtroPaso.defaultPrevented, enOtroPaso.dataTransfer.dropEffect, f().classList.contains('over')], [4, false, 'none', false]);
  assert.equal(arrastre('drop', f().querySelector('[data-rstep="4"]'), { ficheros: [imagen('otra.png')] }).defaultPrevented, false);
  await asentar();
  assert.equal(ficheros(f()).length, 1);
});

test('al cerrar se sueltan las direcciones de las imágenes', async (t) => {
  const { f, escalador } = await conBorrador(t, EN_EL_MOTIVO);
  conFicheros(f().querySelector('[data-esc-files]'), [imagen('uno.png'), PDF, imagen('dos.png')]);
  await asentar();
  escalador.cerrar();
  assert.deepEqual(revocadas(), ['blob:uno.png', 'blob:dos.png']);
});

test('si la ventana se cierra mientras se añaden, no se añaden los que quedan', async (t) => {
  const { f, raiz, escalador } = await conBorrador(t, EN_EL_MOTIVO);
  const formulario = f();
  conFicheros(formulario.querySelector('[data-esc-files]'), [imagen('uno.png'), imagen('dos.png')]);
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  await asentar();
  assert.deepEqual([URL.createObjectURL.mock.callCount(), ficheros(formulario)], [1, []]);
});

test('una imagen que acaba de comprobarse con la ventana ya cerrada no entra en la siguiente y suelta su dirección', async (t) => {
  const { f, raiz, escalador } = await conBorrador(t, EN_EL_MOTIVO);
  conFicheros(f().querySelector('[data-esc-files]'), [imagen('uno.png')]);
  escalador.cerrar();
  raiz.querySelector(conMarca('ventana-de-escalar')).remove();
  await escalador.abrir(ISSUE, null, () => {});
  await asentar();
  assert.deepEqual([revocadas(), f().querySelectorAll(conMarca('ficha')).length], [['blob:uno.png'], 0]);
  conFicheros(f().querySelector('[data-esc-files]'), [imagen('dos.png')]);
  await asentar();
  assert.deepEqual([ficheros(f()), f().elements.reason.value], [['[imagen1]×'], '[imagen1]']);
});

test('al retomar un borrador con imágenes en el motivo, la siguiente sigue la numeración y no pisa ninguna', async (t) => {
  const { f } = await conBorrador(t, CON_FICHAS);
  conFicheros(f().querySelector('[data-esc-files]'), [imagen('uno.png')]);
  await asentar();
  assert.deepEqual([ficheros(f()), f().elements.reason.value], [['[imagen4]×'], 'Mío [imagen3] y [imagen1][imagen4]']);
});
