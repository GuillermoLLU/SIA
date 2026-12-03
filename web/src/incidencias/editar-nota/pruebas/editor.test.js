import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO, FALTA_LA_NOTA } from '../constantes.js';
import { clicar, editar, error, escape, escribir, intro, mandar, montar } from './ayudantes.js';

test('Editar despliega la nota y pone el editor en el sitio de su caja, con su texto, su issue y su nota, y el foco al final', (t) => {
  const m = montar(t);
  editar(m, 'n7');
  const nota = m.raiz.querySelector('[data-note-key="n7"]');
  assert.deepEqual([m.sucesos, nota.querySelector('[data-note-fold]'), m.editor().parentElement === m.raiz.querySelector(conMarca('cuerpo-de-n7')), m.editor().dataset.issue, m.editor().dataset.nota], [[['abierta', 'n7']], null, true, 'INC1', '7']);
  assert.deepEqual([m.caja().value, document.activeElement === m.caja(), m.caja().selectionStart, error(m)], ['Hola. <b>Adiós</b>', true, 18, null]);
});

test('una llamada sin nada que contar no tiene caja: el editor va al final de la nota', (t) => {
  const m = montar(t);
  editar(m, 'n8');
  const cuerpo = m.raiz.querySelector(conMarca('cuerpo-de-n8'));
  assert.deepEqual([cuerpo.lastElementChild === m.editor(), m.caja().value, m.editor().dataset.nota], [true, '+34 600 111 222', '8']);
});

test('pulsar Editar otra vez, o dos seguidas, con el editor abierto no pone otro: vuelve a él sin perder lo escrito', (t) => {
  const m = montar(t);
  editar(m, 'n7');
  editar(m, 'n7');
  escribir(m, 'A medias');
  m.caja().blur();
  editar(m, 'n7');
  editar(m, 'n8');
  editar(m, 'n8');
  const editores = (clave) => m.raiz.querySelectorAll(`[data-note-key="${clave}"] [data-note-edit]`).length;
  assert.deepEqual([editores('n7'), editores('n8'), m.raiz.querySelector('[data-note-key="n7"] [data-note-edit] textarea').value], [1, 1, 'A medias']);
  editar(m, 'n7');
  assert.equal(document.activeElement, m.raiz.querySelector('[data-note-key="n7"] [data-note-edit] textarea'));
});

test('Cancelar y Escape en el editor lo cancelan; Escape fuera de él no', (t) => {
  const m = montar(t);
  editar(m, 'n7');
  clicar(m.editor().querySelector('[data-edit-cancel]'));
  assert.deepEqual([m.sucesos.at(-1), m.editor()], [['cancelada'], null]);
  editar(m, 'n7');
  const pasan = [];
  document.addEventListener('keydown', (evento) => pasan.push(evento.key));
  const cancelando = escape(m.caja());
  assert.deepEqual([cancelando.defaultPrevented, pasan, m.sucesos.at(-1), m.editor()], [true, [], ['cancelada'], null]);
  assert.equal(escape(m.raiz.querySelector(conMarca('otra-caja'))).defaultPrevented, false);
  assert.equal(m.sucesos.filter(([suceso]) => suceso === 'cancelada').length, 2);
});

test('guardar sin texto, o solo con espacios, dice que falta y no guarda; escribir lo esconde; Mayúsculas e Intro no guarda', async (t) => {
  const m = montar(t);
  editar(m, 'n7');
  escribir(m, ' \n ');
  assert.equal(intro(m.caja()).defaultPrevented, true);
  assert.equal(error(m), FALTA_LA_NOTA);
  escribir(m, 'Hola');
  assert.equal(error(m), null);
  assert.equal(intro(m.caja(), true).defaultPrevented, false);
  escribir(m, '');
  mandar(m.editor());
  await asentar();
  assert.deepEqual([error(m), m.llamadas], [FALTA_LA_NOTA, []]);
});

test('Intro guarda una sola vez aunque se repita: apaga Guardar mientras deja el texto sin espacios a los lados; después Seguimiento se pone al día y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { 'PUT /api/issues/INC1/notes/7': () => pendiente.then(() => ({ status: 200, body: { ok: true } })) } });
  editar(m, 'n7');
  escribir(m, '  Ya va.  ');
  intro(m.caja());
  intro(m.caja());
  mandar(m.editor());
  await asentar();
  assert.deepEqual([m.guardar().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [['PUT /api/issues/INC1/notes/7', { body: 'Ya va.' }]], [['abierta', 'n7']]]);
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos, [['abierta', 'n7'], ['editada'], ['aviso', AVISO]]);
});

test('si el bridge no la deja, avisa con su motivo, conserva lo escrito y vuelve a encender Guardar', async (t) => {
  const m = montar(t, { rutas: { 'PUT /api/issues/INC1/notes/7': () => ({ status: 403, body: { error: 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.' } }) } });
  editar(m, 'n7');
  escribir(m, 'Ya va.');
  mandar(m.editor());
  await asentar();
  assert.deepEqual([m.sucesos.at(-1), m.caja().value, m.guardar().disabled], [['aviso', 'Una nota solo se puede editar durante las 24 horas siguientes a escribirla.'], 'Ya va.', false]);
});

test('lo que se pulsa, se teclea, se escribe o se envía fuera del editor no lo toca', async (t) => {
  const m = montar(t);
  editar(m, 'n7');
  escribir(m, '');
  mandar(m.editor());
  const otra = m.raiz.querySelector(conMarca('otra-caja'));
  otra.dispatchEvent(new window.Event('input', { bubbles: true }));
  const tecleado = intro(otra);
  const enviado = mandar(m.raiz.querySelector(conMarca('otro-formulario')));
  clicar(m.raiz.querySelector(conMarca('fuera')));
  await asentar();
  assert.deepEqual([error(m), tecleado.defaultPrevented, enviado.defaultPrevented, m.llamadas, m.sucesos], [FALTA_LA_NOTA, false, false, [], [['abierta', 'n7']]]);
});

test('soltar deja de escuchar la mesa', (t) => {
  const m = montar(t);
  m.edicion.soltar();
  editar(m, 'n7');
  assert.deepEqual([m.editor(), m.sucesos], [null, []]);
});
