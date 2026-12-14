import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar, pulsar, tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { FALTA_EL_TELEFONO, FALTA_LO_HABLADO, NO_ES_UN_TELEFONO, NO_SE_GUARDO } from '../constantes.js';
import { abrirLaVentana, clicar, criticidad, elegirCriticidad, error, guardar, montar, rellenar, resultadoAbierto } from './ayudantes.js';
import { ID, LO_HABLADO, TELEFONO } from './constantes.js';

test('pulsar un resultado abre su issue fuera de la mesa, con su detalle, sus últimas notas y el foco en el teléfono; queda ocupada', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  assert.deepEqual([ventana.parentElement, m.raiz.contains(ventana), m.lista().hidden, document.activeElement, m.atencion.ocupada()], [document.body, false, true, ventana.querySelector(conMarca('telefono-del-centro')), true]);
  assert.deepEqual([...ventana.querySelectorAll('[data-note-key]')].map((nota) => nota.dataset.noteKey), ['r0', 'r1', 'n7']);
  assert.deepEqual(m.llamadas.map(({ clave }) => clave), ['GET /api/issues/search', `GET /api/issues/${ID}`]);
});

test('pulsar dos veces seguidas un resultado la pide y la abre una sola vez', async (t) => {
  const m = montar(t);
  await abrirLaVentana(t, m);
  m.ventana().remove();
  m.lista().hidden = false;
  clicar(resultadoAbierto(m));
  clicar(resultadoAbierto(m));
  await asentar();
  assert.deepEqual([document.querySelectorAll('[data-incoming-modal]').length, m.llamadas.filter(({ clave }) => clave === `GET /api/issues/${ID}`).length], [1, 2]);
});

test('si la issue ya no está, avisa con el motivo del bridge y no abre nada; después se puede volver a pedir', async (t) => {
  let veces = 0;
  const m = montar(t, { rutas: { [`GET /api/issues/${ID}`]: () => ({ status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } }) } });
  await abrirLaVentana(t, m);
  veces = m.llamadas.length;
  clicar(resultadoAbierto(m));
  await asentar();
  assert.deepEqual([m.avisos, m.ventana(), m.llamadas.length - veces], [['Esa incidencia ya no está en la foto.', 'Esa incidencia ya no está en la foto.'], null, 1]);
});
test('«Guardar llamada» se enciende solo con teléfono y con lo que se habló, sin contar los espacios; con un teléfono que no vale, dice que no lo parece y no guarda', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  const boton = () => ventana.querySelector(conMarca('guardar-la-llamada'));
  const antes = m.llamadas.length;
  const falta = () => ventana.querySelector(conMarca('falta-para-guardar')).textContent;
  assert.deepEqual([boton().disabled, falta()], [true, FALTA_EL_TELEFONO]);
  rellenar(ventana, 'telefono-del-centro', '1234');
  assert.deepEqual([boton().disabled, falta()], [true, FALTA_LO_HABLADO]);
  rellenar(ventana, 'lo-que-se-hablo', '   ');
  assert.deepEqual([boton().disabled, falta()], [true, FALTA_LO_HABLADO]);
  rellenar(ventana, 'lo-que-se-hablo', ' Hola ');
  assert.deepEqual([boton().disabled, falta()], [false, '']);
  assert.deepEqual([guardar(ventana).defaultPrevented, error(ventana)], [true, NO_ES_UN_TELEFONO]);
  await asentar();
  assert.equal(m.llamadas.length - antes, 0);
  rellenar(ventana, 'telefono-del-centro', ' ');
  assert.deepEqual([error(ventana), boton().disabled, falta()], [null, true, FALTA_EL_TELEFONO]);
});

test('cambiar la criticidad en su desplegable la marca como cambiada y avisa de cambios sin guardar; volver a la de antes lo quita', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  elegirCriticidad(ventana, 'HIGH');
  assert.deepEqual([criticidad(ventana), ventana.querySelector('[data-pick-btn]').getAttribute('aria-expanded')], [['k-sev inc-sev HIGH cambiada', false, false, 'Alta'], 'false']);
  elegirCriticidad(ventana, 'CRITICAL');
  assert.deepEqual(criticidad(ventana), ['k-sev inc-sev CRITICAL', true, true, 'Crítica']);
});

test('guardar con la criticidad cambiada avisa además de que su cambio queda pendiente en Remedy', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  elegirCriticidad(ventana, 'LOW');
  rellenar(ventana, 'telefono-del-centro', TELEFONO);
  rellenar(ventana, 'lo-que-se-hablo', LO_HABLADO);
  guardar(ventana);
  await asentar();
  assert.deepEqual(m.avisos, [`Llamada registrada en el Seguimiento de ${ID}. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos. Pendiente cambiar la criticidad a Baja en Remedy: aún no está integrado.`]);
});

test('guardar apaga el botón mientras deja la llamada atendida e interna en Seguimiento; después cierra, vacía el buscador y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => pendiente.then(() => ({ status: 200, body: { id: 'n1' } })) } });
  const ventana = await abrirLaVentana(t, m);
  rellenar(ventana, 'telefono-del-centro', TELEFONO);
  rellenar(ventana, 'lo-que-se-hablo', LO_HABLADO);
  guardar(ventana);
  await asentar();
  assert.deepEqual([ventana.querySelector(conMarca('guardar-la-llamada')).disabled, m.llamadas.at(-1).cuerpo, m.avisos], [true, { body: '+34 600 111 222 Reinician la PDA y vuelve.', tag: 'CALLOK', visibility: 'internal' }, []]);
  soltar();
  await asentar();
  assert.deepEqual([m.ventana(), m.buscador().value, m.atencion.ocupada(), m.avisos], [null, '', false, [`Llamada registrada en el Seguimiento de ${ID}. Aún no llega a Remedy: irá por SIGLO cuando lo conectemos.`]]);
});

test('si el bridge no la guarda, dice su motivo, vuelve a encender el botón y no cierra', async (t) => {
  const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => ({ status: 400, body: { error: 'La nota necesita texto, hasta 4.000 caracteres.' } }) } });
  const ventana = await abrirLaVentana(t, m);
  rellenar(ventana, 'telefono-del-centro', TELEFONO);
  rellenar(ventana, 'lo-que-se-hablo', 'x'.repeat(4001));
  guardar(ventana);
  await asentar();
  assert.deepEqual([error(ventana), ventana.querySelector(conMarca('guardar-la-llamada')).disabled, m.ventana(), m.avisos], ['La nota necesita texto, hasta 4.000 caracteres.', false, ventana, []]);
});

test('si la ventana se cierra mientras guarda, se termina igual y no cierra otra ventana abierta después', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => pendiente.then(() => ({ status: 200, body: { id: 'n1' } })) } });
  const primera = await abrirLaVentana(t, m);
  rellenar(primera, 'telefono-del-centro', TELEFONO);
  rellenar(primera, 'lo-que-se-hablo', LO_HABLADO);
  guardar(primera);
  await asentar();
  clicar(primera.querySelector('[data-incoming-cancel]'));
  const segunda = await abrirLaVentana(t, m);
  soltar();
  await asentar();
  assert.deepEqual([m.ventana(), primera.isConnected, m.avisos.length], [segunda, false, 1]);
});

test('si la ventana se cierra mientras guarda y el bridge no la guarda, el motivo sale en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => pendiente.then(() => ({ status: 403, body: { error: 'No puedes.' } })) } });
  const ventana = await abrirLaVentana(t, m);
  rellenar(ventana, 'telefono-del-centro', TELEFONO);
  rellenar(ventana, 'lo-que-se-hablo', LO_HABLADO);
  guardar(ventana);
  await asentar();
  clicar(ventana.querySelector('[data-incoming-cancel]'));
  soltar();
  await asentar();
  assert.deepEqual([m.ventana(), m.avisos], [null, [`${NO_SE_GUARDO}No puedes.`]]);
  assert.equal(NO_SE_GUARDO, 'No se ha guardado la llamada: ');
});

test('si la mesa ya no tiene la tarjeta cuando se guarda, se guarda igual y avisa', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  m.raiz.innerHTML = '';
  rellenar(ventana, 'telefono-del-centro', TELEFONO);
  rellenar(ventana, 'lo-que-se-hablo', LO_HABLADO);
  guardar(ventana);
  await asentar();
  assert.deepEqual([m.ventana(), m.avisos.length], [null, 1]);
});

test('Reclamar pide la reclamación de la issue abierta sin cerrar la ventana ni tocar la llamada', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  const antes = m.llamadas.length;
  clicar(ventana.querySelector(conMarca('reclamar-en-la-llamada')));
  assert.deepEqual([m.reclamadas, m.ventana() === ventana, m.llamadas.length - antes], [[ID], true, 0]);
});

test('Cancelar cierra la ventana sin guardar', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  const antes = m.llamadas.length;
  clicar(ventana.querySelector('[data-incoming-cancel]'));
  assert.deepEqual([m.ventana(), m.llamadas.length - antes], [null, 0]);
});

test('pulsar el fondo cierra; pulsar dentro, o empezar a pulsar dentro y soltar en el fondo, no', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  clicar(ventana.querySelector(conMarca('telefono-del-centro')));
  pulsar(ventana.querySelector(conMarca('lo-que-se-hablo')));
  clicar(ventana);
  assert.equal(m.ventana(), ventana);
  pulsar(ventana);
  clicar(ventana);
  assert.equal(m.ventana(), null);
});

test('un doble clic en una nota la despliega o la pliega una sola vez: el segundo clic no cuenta', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  const abierta = () => ventana.querySelector('[data-note-key="r0"]').classList.contains('open');
  const caja = () => ventana.querySelector('[data-note-key="r0"] [data-note-fold]');
  clicar(caja(), 1);
  clicar(caja(), 2);
  const tras = abierta();
  clicar(caja(), 1);
  clicar(caja(), 2);
  assert.deepEqual([tras, abierta()], [true, false]);
});

test('pulsar una nota la despliega y otra vez la pliega; con Intro o espacio también, con otra tecla no', async (t) => {
  const m = montar(t);
  const ventana = await abrirLaVentana(t, m);
  const abierta = () => ventana.querySelector('[data-note-key="r0"]').classList.contains('open');
  clicar(ventana.querySelector('[data-note-key="r0"] [data-note-fold]'));
  assert.equal(abierta(), true);
  assert.equal(tecla(ventana.querySelector('[data-note-key="r0"] [data-note-fold]'), 'Enter').defaultPrevented, true);
  assert.equal(abierta(), false);
  tecla(ventana.querySelector('[data-note-key="r0"] [data-note-fold]'), ' ');
  assert.equal(abierta(), true);
  assert.deepEqual([tecla(ventana.querySelector('[data-note-key="r0"] [data-note-fold]'), 'a').defaultPrevented, abierta()], [false, true]);
  assert.equal(tecla(ventana.querySelector(conMarca('lo-que-se-hablo')), 'Enter').defaultPrevented, false);
});
