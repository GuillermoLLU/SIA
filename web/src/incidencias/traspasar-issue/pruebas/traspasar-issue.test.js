import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { NO_SE_TRASPASO } from '../constantes.js';
import { abrirElSelector, companerosEnLaLista, elegir, enviar, error, escribir, modo, montar, pulsar, selectoresAbiertos } from './ayudantes.js';
import { AVISO_EQUIPO, ISSUE_SISU, TRASPASADA } from './constantes.js';

test('abrir pide los compañeros y solo ofrece los que conocen el origen de la issue; empieza en «A un compañero», con el foco en el motivo', async (t) => {
  const { raiz, f, llamadas } = await montar(t);
  assert.deepEqual([llamadas.map(({ clave }) => clave), companerosEnLaLista(f()), modo(f()), document.activeElement, error(f()), raiz.querySelectorAll(conMarca('ventana-del-traspaso')).length], [['GET /api/issues/teammates'], ['u1', 'u3', 'u4'], ['person', 'true', 'false', false, true], f().elements.comment, null, 1]);
});

test('sin compañeros que conozcan su origen: el selector apagado dice por qué', async (t) => {
  const { f } = await montar(t, { issue: ISSUE_SISU, rutas: { 'GET /api/issues/teammates': () => ({ status: 200, body: { teammates: [{ id: 'u1', name: 'Ana', groups: ['SGA'] }] } }) } });
  assert.deepEqual(companerosEnLaLista(f()), []);
  assert.match(f().querySelector('[data-transfer-pane="person"] [data-pick-btn]').outerHTML, /disabled[^>]*>.*Nadie más tiene el conocimiento de SISU/);
});

test('cambiar a «A otro equipo» y volver cambia el formulario en el sitio, cierra el selector abierto, esconde el error y conserva el motivo', async (t) => {
  const { raiz, f } = await montar(t);
  escribir(f(), 'Motivo que se queda');
  enviar(f());
  abrirElSelector(f(), 'person');
  pulsar(f().querySelector('[data-transfer-mode="team"]'));
  assert.deepEqual([modo(f()), selectoresAbiertos(raiz), error(f()), f().elements.comment.value], [['team', 'false', 'true', true, false], 0, null, 'Motivo que se queda']);
  pulsar(f().querySelector('[data-transfer-mode="person"] i'));
  assert.deepEqual(modo(f()), ['person', 'true', 'false', false, true]);
});

test('enviar con algo que falta dice lo primero que falta y no traspasa; elegir o escribir lo esconde', async (t) => {
  const { f, llamadas, sucesos } = await montar(t);
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, 'Falta: Compañero.']);
  elegir(f(), 'to', 'u1');
  assert.equal(error(f()), null);
  escribir(f(), '   ');
  enviar(f());
  assert.equal(error(f()), 'Falta: Motivo.');
  pulsar(f().querySelector('[data-transfer-mode="team"]'));
  escribir(f(), 'Va al equipo');
  enviar(f());
  assert.deepEqual([error(f()), llamadas.length, sucesos, f().querySelector('[type=submit]').disabled], ['Falta: Equipo.', 1, [], false]);
});

test('a un compañero: apaga el botón mientras traspasa con el motivo limpio y después cierra, pone al día la mesa y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => pendiente.then(() => ({ status: 200, body: TRASPASADA })) } });
  const formulario = f();
  elegir(formulario, 'to', 'u1');
  escribir(formulario, ' Lleva dos llamadas. ');
  enviar(formulario);
  await asentar();
  assert.deepEqual([formulario.querySelector('[type=submit]').disabled, llamadas.at(-1).clave, llamadas.at(-1).cuerpo, sucesos], [true, 'POST /api/issues/INC1/transfer', { to: 'u1', comment: 'Lleva dos llamadas.' }, []]);
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['traspasada'], ['aviso', 'Traspasada a Ana <SGA>.']]);
});

test('a otro equipo: deja la nota del traspaso y después cierra, pone al día Seguimiento y avisa', async (t) => {
  const { f, llamadas, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => ({ status: 200, body: { id: 'n1' } }) } });
  pulsar(f().querySelector('[data-transfer-mode="team"]'));
  elegir(f(), 'team', 'teleco');
  escribir(f(), ' Red del centro caída. ');
  enviar(f());
  await asentar();
  assert.deepEqual([llamadas.at(-1).clave, llamadas.at(-1).cuerpo, sucesos], ['POST /api/issues/INC1/notes', { body: 'Traspasada a Telecomunicaciones: Red del centro caída.' }, [['cerrada'], ['anotada'], ['aviso', AVISO_EQUIPO]]]);
});

test('si el bridge no lo traspasa: dice su motivo, vuelve a encender el botón y no cierra', async (t) => {
  const { f, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => ({ status: 403, body: { error: 'Solo puedes traspasar tus incidencias.' } }) } });
  elegir(f(), 'to', 'u1');
  escribir(f(), 'Motivo');
  enviar(f());
  await asentar();
  assert.deepEqual([error(f()), f().querySelector('[type=submit]').disabled, sucesos], ['Solo puedes traspasar tus incidencias.', false, []]);
});

test('si la ventana se cierra mientras traspasa, se termina igual: no vuelve a cerrar, pone al día la mesa y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => pendiente.then(() => ({ status: 200, body: TRASPASADA })) } });
  elegir(f(), 'to', 'u3');
  escribir(f(), 'Motivo');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['traspasada'], ['aviso', 'Traspasada a Ciro.']]);
});

test('si la ventana se cierra mientras traspasa y el bridge no lo deja, el motivo sale en el aviso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => pendiente.then(() => ({ status: 409, body: { error: 'Ya no es tuya.' } })) } });
  elegir(f(), 'to', 'u1');
  escribir(f(), 'Motivo');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['aviso', `${NO_SE_TRASPASO}Ya no es tuya.`]]);
  assert.equal(NO_SE_TRASPASO, 'No se ha traspasado: ');
});

test('lo que se pulsa, escribe o envía fuera de la ventana de traspasar no la toca', async (t) => {
  const { raiz, f, sucesos } = await montar(t);
  enviar(f());
  pulsar(raiz.querySelector(':scope > [data-transfer-mode]'));
  const otro = raiz.querySelector('[name="otro"]');
  otro.dispatchEvent(new window.Event('input', { bubbles: true }));
  const evento = enviar(raiz.querySelector('[data-act-form="otra"]'));
  assert.deepEqual([modo(f()), error(f()), evento.defaultPrevented, sucesos], [['person', 'true', 'false', false, true], 'Falta: Compañero.', false, []]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', async (t) => {
  const { traspaso, raiz } = await montar(t);
  traspaso.cerrar();
  traspaso.cerrar();
  assert.equal(raiz.querySelectorAll(conMarca('ventana-del-traspaso')).length, 1);
});
