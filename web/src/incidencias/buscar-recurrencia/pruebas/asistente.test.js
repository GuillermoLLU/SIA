import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO_ANTECEDENTES, ELIGE_LA_PADRE } from '../constantes.js';
import { clicar, enviados, escribirProblema, estados, mandar, marcar, montar, titulo } from './ayudantes.js';
import { CANDIDATAS, CON_ANTECEDENTES, EN_GRUPO, FAMILIA } from './constantes.js';

const pasoDe = (m) => m.formulario()?.dataset.paso;

test('al abrir busca las candidatas y enseña el paso 1 con las padres', async (t) => {
  const m = await montar(t);
  assert.deepEqual([pasoDe(m), m.formulario().dataset.issue, m.raiz.querySelectorAll('input[name=parent]').length, enviados(m)], ['1', 'INC1', 1, [['GET /api/issues/INC1/recurrence', undefined]]]);
});

test('vincular sin elegir la padre dice que falta y no vincula; escribir o elegir no lo toca más', async (t) => {
  const m = await montar(t);
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([m.error(), enviados(m).length], [ELIGE_LA_PADRE, 1]);
  m.formulario().dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.equal(m.error(), null);
});

test('vincular va una sola vez aunque se envíe dos: cierra, avisa y pone la mesa al día', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/join': () => pendiente.then(() => ({ status: 200, body: { holder: 'Luis', parent: 'INC2', family: FAMILIA } })) } });
  marcar(m, 'INC2');
  mandar(m.formulario());
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([m.boton('vincular').disabled, m.raiz.querySelector('[data-act-cancel]').disabled, enviados(m).slice(1)], [true, false, [['POST /api/issues/INC1/recurrence/join', { parent: 'INC2' }]]]);
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos, [['cerrada'], ['vinculada'], ['aviso', 'Vinculada a INC2 y en la mesa de Luis. El estado en Remedy y la unión al escalado quedan pendientes.']]);
});

test('si el bridge no la deja vincular, dice por qué y vuelve a encender', async (t) => {
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/join': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }) } });
  marcar(m, 'INC2');
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([m.error(), m.boton('vincular').disabled, m.sucesos], ['Esa issue no es tuya.', false, []]);
});

test('Ninguna pasa al paso 2; crear el grupo manda las marcadas y el problema, repinta la familia, avisa y pasa al paso 3', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  assert.equal(pasoDe(m), '2');
  marcar(m, 'INC3');
  escribirProblema(m, 'PDA sin red');
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([enviados(m).at(-1), m.sucesos, pasoDe(m), m.raiz.querySelectorAll('input[name=antecedent]').length], [['POST /api/issues/INC1/recurrence/group', { children: ['INC3'], problem: 'PDA sin red' }], [['cambiada', 'INC1', FAMILIA], ['aviso', 'Grupo creado con INC2 de padre, en la mesa de Ana. En Remedy queda pendiente.']], '3', 1]);
});

test('tras crear un grupo, terminar repinta la familia con sus antecedentes, avisa y abre la padre para trabajar en ella', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  marcar(m, 'INC3');
  escribirProblema(m, 'PDA sin red');
  mandar(m.formulario());
  await asentar();
  marcar(m, 'INC6');
  mandar(m.formulario());
  await asentar();
  assert.deepEqual(m.sucesos.slice(2), [['cerrada'], ['cambiada', 'INC1', CON_ANTECEDENTES], ['aviso', AVISO_ANTECEDENTES], ['padre', 'INC2']]);
});

test('no hay recurrencia deja la nota, quita Buscar recurrencia y pasa al paso 3', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  clicar(m.boton('sin-recurrencia'));
  await asentar();
  assert.deepEqual([enviados(m).at(-1), m.sucesos, pasoDe(m)], [['POST /api/issues/INC1/recurrence/none', {}], [['cambiada', 'INC1', null]], '3']);
});

test('sin grupo, terminar manda los antecedentes marcados, cierra, repinta la familia con ellos y avisa, sin abrir ninguna padre', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  clicar(m.boton('sin-recurrencia'));
  await asentar();
  marcar(m, 'INC6');
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([enviados(m).at(-1), m.sucesos.slice(1)], [['POST /api/issues/INC1/recurrence/background', { parents: ['INC6'] }], [['cerrada'], ['cambiada', 'INC1', CON_ANTECEDENTES], ['aviso', AVISO_ANTECEDENTES]]]);
});

test('cerrada mientras termina, se termina igual; y si el bridge falla con la ventana cerrada, avisa', async (t) => {
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/join': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }) } });
  marcar(m, 'INC2');
  mandar(m.formulario());
  m.cerrarVentana();
  m.busqueda.cerrar();
  await asentar();
  assert.deepEqual(m.sucesos, [['cerrada'], ['aviso', 'Esa issue no es tuya.']]);
});

test('cerrada antes de llegar el siguiente paso, no pinta nada y lo hecho se queda hecho', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/none': () => pendiente.then(() => ({ status: 200, body: { id: 9 } })) } });
  clicar(m.boton('ninguna'));
  clicar(m.boton('sin-recurrencia'));
  m.cerrarVentana();
  soltar();
  await asentar();
  assert.deepEqual([m.formulario(), m.sucesos], [null, [['cerrada'], ['cambiada', 'INC1', null]]]);
});

test('si no llegan las candidatas, lo dice en la ventana', async (t) => {
  const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => ({ status: 503, body: { error: 'Sin conexión.' } }) } });
  assert.deepEqual([m.error(), m.raiz.querySelector(conMarca('buscando')), m.raiz.querySelectorAll('[data-cuerpo]').length], ['Sin conexión.', null, 0]);
});

test('si se cierra antes de llegar las candidatas, no pinta ni dice nada', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => pendiente.then(() => ({ status: 503, body: { error: 'Sin conexión.' } })) } });
  m.cerrarVentana();
  soltar();
  await asentar();
  assert.deepEqual([m.formulario(), m.sucesos], [null, [['cerrada']]]);
});

test('sin padres ni sueltas no hay Vincular ni Crear grupo, y lo dicen', async (t) => {
  const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => ({ status: 200, body: { ...CANDIDATAS, parents: [], loose: [] } }) } });
  const paso1 = [m.boton('vincular'), m.visibles(conMarca('sin-candidatas')).length];
  clicar(m.boton('ninguna'));
  assert.deepEqual([...paso1, m.boton('crear-grupo'), m.boton('problema-del-grupo'), m.visibles(conMarca('sin-candidatas')).length], [null, 1, null, null, 1]);
});

test('lo que se pulsa, se escribe o se envía fuera del asistente no lo toca', async (t) => {
  const m = await montar(t);
  const enviado = mandar(m.raiz.querySelector(conMarca('otro-formulario')));
  clicar(m.boton('ninguna-de-fuera'));
  clicar(m.raiz);
  m.raiz.querySelector(conMarca('otra-caja')).dispatchEvent(new window.Event('input', { bubbles: true }));
  await asentar();
  assert.deepEqual([enviado.defaultPrevented, pasoDe(m), enviados(m).length], [false, '1', 1]);
});

test('cada paso tiene su título y la serie marca dónde se está; la ventana es la misma en todos los pasos', async (t) => {
  const m = await montar(t);
  const ventana = m.formulario();
  const paso1 = [titulo(m), estados(m)];
  clicar(m.boton('ninguna'));
  assert.deepEqual([...paso1, titulo(m), estados(m), m.formulario() === ventana], ['Vincular a un grupo', ['actual', 'cerrado', 'cerrado'], 'Crear grupo', ['abierto', 'actual', 'cerrado'], true]);
});

test('desde la serie se vuelve al paso 1 y al 2, con lo marcado y lo escrito; no hay botón Atrás', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  marcar(m, 'INC3');
  escribirProblema(m, 'PDA sin red');
  const sinAtras = m.boton('atras');
  clicar(m.raiz.querySelector('li[data-ir-a-paso="1"] span'));
  const enElUno = [pasoDe(m), titulo(m), estados(m)];
  clicar(m.raiz.querySelector('li[data-ir-a-paso="2"] span'));
  assert.deepEqual([...enElUno, pasoDe(m), m.raiz.querySelector('[data-candidata="INC3"]').checked, m.boton('problema-del-grupo').value, enviados(m).length, sinAtras], ['1', 'Vincular a un grupo', ['actual', 'abierto', 'cerrado'], '2', true, 'PDA sin red', 1, null]);
});

test('un paso aún sin ver no se abre desde la serie', async (t) => {
  const m = await montar(t);
  clicar(m.raiz.querySelector('[data-marca="pasos-de-la-recurrencia"] li[data-estado="cerrado"]'));
  assert.equal(pasoDe(m), '1');
});

test('tras guardar, los pasos 1 y 2 quedan hechos y ya no se vuelve a ellos', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  clicar(m.boton('sin-recurrencia'));
  await asentar();
  m.raiz.querySelectorAll('[data-marca="pasos-de-la-recurrencia"] li').forEach(clicar);
  assert.deepEqual([pasoDe(m), titulo(m), estados(m), m.formulario().querySelectorAll('[data-ir-a-paso]').length], ['3', 'Buscar antecedentes', ['hecho', 'hecho', 'actual'], 0]);
});

test('mientras se guarda, la ventana enseña que carga y no se cambia de paso; al acabar, deja de cargar', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/none': () => pendiente.then(() => ({ status: 200, body: { id: 9 } })) } });
  clicar(m.boton('ninguna'));
  clicar(m.boton('sin-recurrencia'));
  clicar(m.raiz.querySelector('li[data-ir-a-paso="1"]'));
  const cargando = [m.formulario().dataset.ocupada, pasoDe(m)];
  soltar();
  await asentar();
  assert.deepEqual([...cargando, m.formulario().dataset.ocupada, m.boton('terminar').disabled, pasoDe(m)], ['true', '2', undefined, false, '3']);
});

test('si se cierra antes de llegar las candidatas y llegan, no pinta nada', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => pendiente.then(() => ({ status: 200, body: CANDIDATAS })) } });
  m.cerrarVentana();
  soltar();
  await asentar();
  assert.deepEqual([m.formulario(), m.raiz.querySelectorAll('[data-cuerpo]').length, m.sucesos], [null, 0, [['cerrada']]]);
});

test('para añadir al grupo, se abre en Añadir al grupo, con el paso 1 hecho; añadir manda las marcadas, repinta la familia, avisa y pasa a los antecedentes, con la ventana abierta', async (t) => {
  const m = await montar(t, { abrirCon: 'anadir', rutas: { 'GET /api/issues/INC1/recurrence': () => ({ status: 200, body: EN_GRUPO }) } });
  const alAbrir = [pasoDe(m), titulo(m), estados(m), m.boton('crear-grupo'), m.boton('sin-recurrencia')];
  marcar(m, 'INC3');
  mandar(m.formulario());
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([...alAbrir, enviados(m).slice(1), m.sucesos, pasoDe(m), estados(m)], ['2', 'Añadir al grupo', ['hecho', 'actual', 'cerrado'], null, null, [['POST /api/issues/INC1/recurrence/add', { children: ['INC3'] }]], [['cambiada', 'INC1', FAMILIA], ['aviso', 'Añadida 1 incidencia al grupo, en la mesa de Luis. En Remedy queda pendiente.']], '3', ['hecho', 'hecho', 'actual']]);
});

test('al añadir al grupo, Seguir sin añadir pasa a los antecedentes sin guardar nada, y terminar no abre ninguna padre', async (t) => {
  const m = await montar(t, { abrirCon: 'anadir', rutas: { 'GET /api/issues/INC1/recurrence': () => ({ status: 200, body: EN_GRUPO }) } });
  clicar(m.boton('seguir-sin-anadir'));
  const enLosAntecedentes = [pasoDe(m), enviados(m).length];
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([...enLosAntecedentes, m.sucesos], ['3', 1, [['cerrada'], ['cambiada', 'INC1', CON_ANTECEDENTES], ['aviso', AVISO_ANTECEDENTES]]]);
});

test('para buscar recurrencia, aunque la issue ya esté en un grupo, se abre en el paso 1 con sus tres pasos de siempre', async (t) => {
  const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => ({ status: 200, body: EN_GRUPO }) } });
  assert.deepEqual([pasoDe(m), titulo(m), estados(m), m.boton('vincular') !== null], ['1', 'Vincular a un grupo', ['actual', 'cerrado', 'cerrado'], true]);
});
