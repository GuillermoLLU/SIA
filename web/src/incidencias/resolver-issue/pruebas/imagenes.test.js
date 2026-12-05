import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { arrastre, conFicheros, error, hasta, imagen, llamadasA, montar, pegar, pulsar, subida } from './ayudantes.js';
import { COMPLETO, DIEZ, GUARDADO, INICIO } from './constantes.js';

test('elegir imágenes en una pregunta: cada una se guarda en el borrador y entra en su texto como ficha, con su miniatura', async (t) => {
  let n = 0;
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 2 } }, rutas: { 'PUT /api/issues/INC1/draft/file': () => { n += 1; return subida(n)(); } } });
  const entrada = f().querySelector('[data-rstep="2"] [data-file]');
  conFicheros(entrada, [imagen('uno.png'), imagen('dos.png')]);
  await hasta(() => f().querySelectorAll('[data-rstep="2"] .rv-img').length === 2);
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/issues/INC1/draft/file').map(({ name, type, data }) => [name, type, data]), [['uno.png', 'image/png', 'cG5n'], ['dos.png', 'image/png', 'cG5n']]);
  assert.match(f().elements.what.value, /w\[imagen1\] \[imagen2\]$/);
  assert.deepEqual([...f().querySelectorAll('[data-rstep="2"] .rv-img')].map((figura) => [figura.dataset.img, figura.querySelector('img').getAttribute('src')]), [['1', 'blob:prueba'], ['2', 'blob:prueba']]);
  assert.deepEqual([entrada.value, error(f()), f().querySelector('[data-autosave]').textContent.startsWith('Borrador guardado 28/10')], ['', null, true]);
});

test('lo que no son imágenes, de más o demasiado grande se rechaza entero con su motivo', async (t) => {
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, images: DIEZ.slice(0, 9), step: 1 } } });
  const entrada = f().querySelector('[data-rstep="1"] [data-file]');
  conFicheros(entrada, [imagen('a.txt', 'text/plain')]);
  assert.equal(error(f()), 'Solo se adjuntan imágenes.');
  conFicheros(entrada, [imagen(), imagen()]);
  assert.equal(error(f()), 'Como mucho 10 imágenes por resolución.');
  conFicheros(entrada, [imagen('falsa.png'), imagen('nota.txt', 'text/plain')]);
  assert.equal(error(f()), 'Solo se adjuntan imágenes.');
  conFicheros(entrada, [{ name: 'g.png', type: 'image/png', size: 15 * 1024 * 1024 + 1 }]);
  assert.equal(error(f()), 'Una imagen pasa de 15 MB: elige otra más pequeña.');
  conFicheros(entrada, []);
  await asentar();
  assert.deepEqual(llamadasA(llamadas, 'PUT /api/issues/INC1/draft/file'), []);
});

test('si el bridge no guarda una imagen, lo dice', async (t) => {
  const { f } = await montar(t, { rutas: { 'PUT /api/issues/INC1/draft/file': () => ({ status: 400, body: { error: 'Ese archivo no es una imagen.' } }) } });
  conFicheros(f().querySelector('[data-file]'), [imagen('rota.png')]);
  await hasta(() => error(f()) !== null);
  assert.deepEqual([error(f()), f().elements.note.value, f().querySelectorAll('.rv-img').length], ['No se ha podido guardar «rota.png»: Ese archivo no es una imagen.', '', 0]);
});

test('si una imagen no se puede leer, lo dice y no la manda', async (t) => {
  const { f, llamadas } = await montar(t);
  globalThis.FileReader = class {
    readAsDataURL() {
      this.error = new Error('ilegible');
      this.onerror();
    }
  };
  conFicheros(f().querySelector('[data-file]'), [imagen()]);
  await hasta(() => error(f()) !== null);
  assert.deepEqual([error(f()), llamadasA(llamadas, 'PUT /api/issues/INC1/draft/file')], ['No se ha podido guardar «a.png»: ilegible', []]);
});

test('una imagen que se guarda cuando la ventana ya se cerró no toca nada', async (t) => {
  const { f, resolver, llamadas } = await montar(t, { rutas: { 'PUT /api/issues/INC1/draft/file': subida(4) } });
  const formulario = f();
  conFicheros(formulario.querySelector('[data-file]'), [imagen()]);
  resolver.cerrar();
  await hasta(() => llamadas.some((llamada) => llamada.clave === 'PUT /api/issues/INC1/draft/file'));
  assert.equal(formulario.querySelectorAll('.rv-img').length, 0);
});

test('pegar una captura en un campo la pone en ese campo; pegar texto no hace nada; pegar otro archivo se rechaza', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 3 } }, rutas: { 'PUT /api/issues/INC1/draft/file': subida(1) } });
  assert.equal(pegar(f().querySelector('[data-ed="how"]'), []).defaultPrevented, false);
  assert.deepEqual([pegar(f().querySelector('[data-ed="how"]'), [imagen('a.txt', 'text/plain')]).defaultPrevented, error(f())], [true, 'Solo se adjuntan imágenes.']);
  assert.equal(pegar(f().querySelector('[data-ed="how"]'), [imagen()]).defaultPrevented, true);
  await hasta(() => /\[imagen1\]/.test(f().elements.how.value));
  assert.match(f().elements.how.value, /\[imagen1\]$/);
});

test('pegar fuera de un campo la pone en el último en el que se escribió, si se ve; si no, en el del paso; en el informe, sin campo', async (t) => {
  let n = 0;
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 3 } }, rutas: { 'PUT /api/issues/INC1/draft/file': () => { n += 1; return subida(n)(); } } });
  f().querySelector('[data-ed="how"]').dispatchEvent(new window.FocusEvent('focusin', { bubbles: true }));
  pegar(f().querySelector('[data-rstep="3"] .rv-dock'), [imagen()]);
  await hasta(() => n === 1 && /\[imagen1\]/.test(f().elements.how.value));
  assert.match(f().elements.how.value, /\[imagen1\]$/);
  await pulsar(f().querySelector('[data-step-next]'));
  pegar(f().querySelector('[data-rstep="4"] .rv-dock'), [imagen()]);
  await hasta(() => /\[imagen2\]/.test(f().elements.prevent.value));
  assert.match(f().elements.prevent.value, /\[imagen2\]$/);
  await pulsar(f().querySelector('[data-step-next]'));
  pegar(f().querySelector('[data-cat-search]'), [imagen()]);
  await hasta(() => n === 3);
  assert.equal(n, 3);
  assert.doesNotMatch(`${f().elements.note.value}${f().elements.what.value}${f().elements.how.value}${f().elements.prevent.value}`, /\[imagen3\]/);
});

test('arrastrar archivos sobre un paso de texto lo marca y al soltar van a su campo; en el informe ni se marca ni se guardan', async (t) => {
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 2 } }, rutas: { 'PUT /api/issues/INC1/draft/file': subida(1) } });
  const encima = arrastre('dragover', f().querySelector('[data-rstep="2"] .rv-dock'));
  assert.deepEqual([encima.defaultPrevented, encima.dataTransfer.dropEffect, f().classList.contains('over')], [true, 'copy', true]);
  arrastre('dragleave', f(), { relacionado: f().querySelector('.rv-body') });
  assert.equal(f().classList.contains('over'), true);
  arrastre('dragleave', f(), { relacionado: document.body });
  assert.equal(f().classList.contains('over'), false);
  assert.equal(arrastre('dragover', f().querySelector('.rv-body'), { tipos: ['text/plain'] }).defaultPrevented, false);
  arrastre('dragover', f());
  assert.equal(arrastre('drop', f().querySelector('[data-rstep="2"] .rv-dock'), { ficheros: [imagen()] }).defaultPrevented, true);
  await hasta(() => /\[imagen1\]/.test(f().elements.what.value));
  assert.deepEqual([f().classList.contains('over'), f().elements.what.value.endsWith('[imagen1]')], [false, true]);
  assert.equal(arrastre('drop', f(), { tipos: ['text/plain'] }).defaultPrevented, false);
  await pulsar(f().querySelector('[data-step-mark="1"]'));
  await pulsar(f().querySelector('[data-step-mark="2"]'));
  await pulsar(f().querySelector('[data-step-next]'));
  await pulsar(f().querySelector('[data-step-next]'));
  await pulsar(f().querySelector('[data-step-next]'));
  const enElInforme = arrastre('dragover', f().querySelector('[data-rstep="5"]'));
  assert.deepEqual([enElInforme.dataTransfer.dropEffect, f().classList.contains('over')], ['none', false]);
  arrastre('drop', f().querySelector('[data-rstep="5"]'), { ficheros: [imagen()] });
  await asentar();
  assert.equal(llamadas.filter((llamada) => llamada.clave === 'PUT /api/issues/INC1/draft/file').length, 1);
  arrastre('dragleave', f().querySelector('[data-rstep="5"]'), { relacionado: document.body });
});

test('fuera de su hueco, la página no abre lo que se suelte; dentro, sí lo atiende; lo que no son archivos, ni lo mira', async (t) => {
  const { f, raiz } = await montar(t);
  const fuera = arrastre('dragover', document.body);
  assert.deepEqual([fuera.defaultPrevented, fuera.dataTransfer.dropEffect], [true, 'none']);
  assert.equal(arrastre('drop', document.body).defaultPrevented, true);
  assert.equal(arrastre('dragover', document.body, { tipos: ['text/plain'] }).defaultPrevented, false);
  const dentro = arrastre('dragover', f().querySelector('.rv-dock'));
  assert.equal(dentro.dataTransfer.dropEffect, 'copy');
  assert.equal(arrastre('dragover', raiz).dataTransfer.dropEffect, 'none');
});

test('quitar una imagen la quita de todos los textos y del borrador; si el bridge falla, lo dice', async (t) => {
  const { f, llamadas } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, note: 'n [imagen2]', what: 'w [imagen2]', images: [{ n: 2, name: 'b.png', size: 3, type: 'image/png' }], step: 2 } }, rutas: { 'GET /api/issues/INC1/draft/file/2': () => ({ status: 200, body: { type: 'image/png', data: 'AA' } }), 'DELETE /api/issues/INC1/draft/file/2': () => ({ status: 503, body: { error: 'La BBDD local de borradores no está disponible.' } }) } });
  await pulsar(f().querySelector('[data-rstep="2"] [data-img-drop="2"]'));
  assert.deepEqual([f().elements.note.value, f().elements.what.value, f().querySelectorAll('.rv-img').length], ['n', 'w', 0]);
  assert.deepEqual(llamadas.map((llamada) => llamada.clave).filter((clave) => clave !== 'GET /api/issues/INC1/resolve'), ['GET /api/issues/INC1/draft/file/2', 'PUT /api/issues/INC1/draft', 'DELETE /api/issues/INC1/draft/file/2']);
  assert.equal(error(f()), 'No se ha podido quitar la imagen: La BBDD local de borradores no está disponible.');
});

test('una miniatura que no llega lo dice', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, step: 1 } }, rutas: { 'GET /api/issues/INC1/draft/file/2': () => ({ status: 404, body: { error: 'No existe.' } }) } });
  await hasta(() => error(f()) !== null);
  assert.equal(error(f()), 'No se ha podido ver la imagen 2: No existe.');
});

test('una miniatura que llega cuando ya se cerró no se pinta', async (t) => {
  let soltar;
  const { f, resolver } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, step: 1 } }, rutas: { 'GET /api/issues/INC1/draft/file/2': () => new Promise((listo) => { soltar = () => listo({ status: 200, body: { type: 'image/png', data: 'AA' } }); }) } });
  const formulario = f();
  resolver.cerrar();
  soltar();
  await asentar();
  assert.equal(formulario.querySelector('[data-img="2"] img'), null);
});

test('otros archivos para el informe: se listan con su peso y se quitan; sin elegir ninguno, nada', async (t) => {
  const { f } = await montar(t, { inicio: { ...INICIO, draft: { ...GUARDADO, ...COMPLETO, images: [], step: 4 } } });
  await pulsar(f().querySelector('[data-step-next]'));
  const entrada = f().querySelector('[data-extra]');
  conFicheros(entrada, [{ name: 'log.zip', size: 4096 }, { name: 'b.pdf', size: 1024 }]);
  assert.deepEqual([[...f().querySelectorAll('[data-extra-list] li')].map((li) => li.textContent), entrada.value], [['log.zip4 KB×', 'b.pdf1 KB×'], '']);
  await pulsar(f().querySelector('[data-extra-drop="0"]'));
  assert.deepEqual([...f().querySelectorAll('[data-extra-list] li span')].map((span) => span.textContent), ['b.pdf']);
  conFicheros(entrada, []);
  f().elements.lang[1].dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.equal(f().querySelectorAll('[data-extra-list] li').length, 1);
});
