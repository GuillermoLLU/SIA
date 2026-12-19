import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO_ANTECEDENTES } from '../constantes.js';
import { clicar, enviados, estados, mandar, marcar, montar, pasoDe, titulo } from './ayudantes.js';
import { CANDIDATAS, CON_ANTECEDENTES, FAMILIA } from './constantes.js';

test('al abrir busca las candidatas y enseña Añadir al grupo, con el paso 1 hecho y las sueltas', async (t) => {
  const m = await montar(t);
  assert.deepEqual([pasoDe(m), titulo(m), estados(m), m.raiz.querySelectorAll('[data-cuerpo="2"] input[name=child]').length, enviados(m)], ['2', 'Añadir al grupo', ['hecho', 'actual', 'cerrado'], 2, [['GET /api/issues/INC1/recurrence', undefined]]]);
});

test('añadir manda las marcadas una sola vez aunque se pulse dos: repinta la familia, avisa y pasa a los antecedentes con el 2 hecho, con la ventana abierta', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/add': () => pendiente.then(() => ({ status: 200, body: { holder: 'Luis', parent: 'INC<9>', added: ['INC3', 'INC4'], family: FAMILIA, remedy: [{ parent: 'INC<9>', child: 'INC3' }, { parent: 'INC<9>', child: 'INC4' }] } })) } });
  marcar(m, 'INC3');
  marcar(m, 'INC4');
  clicar(m.boton('anadir-al-grupo'));
  clicar(m.boton('anadir-al-grupo'));
  await asentar();
  const mientras = [m.formulario().dataset.ocupada, m.boton('anadir-al-grupo').disabled, m.raiz.querySelector('[data-act-cancel]').disabled];
  soltar();
  await asentar();
  assert.deepEqual([...mientras, enviados(m).slice(1), m.sucesos, pasoDe(m), titulo(m), estados(m), m.formulario().dataset.ocupada], ['true', true, false, [['POST /api/issues/INC1/recurrence/add', { children: ['INC3', 'INC4'] }]], [['cambiada', 'INC1', FAMILIA], ['aviso', 'Añadidas 2 incidencias al grupo, en la mesa de Luis. Falta establecer las relaciones en Remedy: INC3, INC4 como hijas de INC<9>.']], '3', 'Buscar antecedentes', ['hecho', 'hecho', 'actual'], undefined]);
});

test('mientras se añade no se cambia de paso', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/add': () => pendiente.then(() => ({ status: 200, body: { holder: 'Luis', parent: 'INC<9>', added: ['INC3'], family: FAMILIA, remedy: [{ parent: 'INC<9>', child: 'INC3' }] } })) } });
  marcar(m, 'INC3');
  clicar(m.boton('anadir-al-grupo'));
  clicar(m.boton('seguir-sin-anadir'));
  const mientras = pasoDe(m);
  soltar();
  await asentar();
  assert.deepEqual([mientras, pasoDe(m)], ['2', '3']);
});

test('si el bridge no deja añadir, dice por qué en la ventana y vuelve a encender; escribir o marcar quita el aviso', async (t) => {
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/add': () => ({ status: 400, body: { error: 'Marca al menos una incidencia para añadir al grupo.' } }) } });
  clicar(m.boton('anadir-al-grupo'));
  await asentar();
  const conAviso = [m.error(), m.boton('anadir-al-grupo').disabled, m.sucesos];
  m.formulario().dispatchEvent(new window.Event('input', { bubbles: true }));
  assert.deepEqual([...conAviso, m.error()], ['Marca al menos una incidencia para añadir al grupo.', false, [], null]);
});

test('Seguir sin añadir pasa a los antecedentes sin guardar nada y deja volver al 2 desde la serie, con lo marcado', async (t) => {
  const m = await montar(t);
  marcar(m, 'INC3');
  clicar(m.boton('seguir-sin-anadir'));
  const enLosAntecedentes = [pasoDe(m), estados(m), enviados(m).length];
  clicar(m.raiz.querySelector('li[data-ir-a-paso="2"] span'));
  assert.deepEqual([...enLosAntecedentes, pasoDe(m), m.raiz.querySelector('[data-candidata="INC3"]').checked], ['3', ['hecho', 'abierto', 'actual'], 1, '2', true]);
});

test('terminar manda los antecedentes marcados, cierra, repinta la familia con ellos y avisa', async (t) => {
  const m = await montar(t);
  clicar(m.boton('seguir-sin-anadir'));
  marcar(m, 'INC6');
  clicar(m.boton('terminar'));
  await asentar();
  assert.deepEqual([enviados(m).at(-1), m.sucesos], [['POST /api/issues/INC1/recurrence/background', { parents: ['INC6'] }], [['cerrada'], ['cambiada', 'INC1', CON_ANTECEDENTES], ['aviso', AVISO_ANTECEDENTES]]]);
});

test('cerrada mientras termina, se termina igual; y si el bridge falla con la ventana cerrada, avisa', async (t) => {
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/background': () => ({ status: 403, body: { error: 'Esa issue no es tuya.' } }) } });
  clicar(m.boton('seguir-sin-anadir'));
  clicar(m.boton('terminar'));
  m.cerrarVentana();
  m.anadir.cerrar();
  await asentar();
  assert.deepEqual(m.sucesos, [['cerrada'], ['salida', 'INC1'], ['aviso', 'Esa issue no es tuya.']]);
});

test('cerrada antes de llegar el siguiente paso, no pinta nada y lo hecho se queda hecho', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/add': () => pendiente.then(() => ({ status: 200, body: { holder: 'Luis', parent: 'INC<9>', added: ['INC3'], family: FAMILIA, remedy: [{ parent: 'INC<9>', child: 'INC3' }] } })) } });
  marcar(m, 'INC3');
  clicar(m.boton('anadir-al-grupo'));
  m.cerrarVentana();
  soltar();
  await asentar();
  assert.deepEqual([m.formulario(), m.sucesos.slice(0, 2)], [null, [['cerrada'], ['cambiada', 'INC1', FAMILIA]]]);
});

test('si no llegan las candidatas, quita el logo y lo dice en la ventana', async (t) => {
  const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => ({ status: 503, body: { error: 'Sin conexión.' } }) } });
  assert.deepEqual([m.error(), m.raiz.querySelector(conMarca('buscando')), m.raiz.querySelectorAll('[data-cuerpo]').length], ['Sin conexión.', null, 0]);
});

test('si se cierra antes de llegar las candidatas, no pinta ni dice nada, lleguen o fallen', async (t) => {
  for (const respuesta of [{ status: 200, body: CANDIDATAS }, { status: 503, body: { error: 'Sin conexión.' } }]) {
    let soltar;
    const pendiente = new Promise((listo) => { soltar = listo; });
    const m = await montar(t, { rutas: { 'GET /api/issues/INC1/recurrence': () => pendiente.then(() => respuesta) } });
    m.cerrarVentana();
    soltar();
    await asentar();
    assert.deepEqual([m.formulario(), m.sucesos], [null, [['cerrada']]]);
  }
});

test('enviar el formulario no hace nada por sí solo; lo de fuera del asistente no lo toca', async (t) => {
  const m = await montar(t);
  const propio = mandar(m.formulario());
  const ajeno = mandar(m.raiz.querySelector(conMarca('otro-formulario')));
  clicar(m.boton('anadir-de-fuera'));
  clicar(m.raiz);
  m.raiz.querySelector(conMarca('otra-caja')).dispatchEvent(new window.Event('input', { bubbles: true }));
  await asentar();
  assert.deepEqual([propio.defaultPrevented, ajeno.defaultPrevented, pasoDe(m), enviados(m).length], [true, false, '2', 1]);
});

test('cerrada mientras termina y el bridge lo guarda, repinta la familia y avisa, sin volver a cerrar', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = await montar(t, { rutas: { 'POST /api/issues/INC1/recurrence/background': () => pendiente.then(() => ({ status: 200, body: { family: CON_ANTECEDENTES } })) } });
  clicar(m.boton('seguir-sin-anadir'));
  clicar(m.boton('terminar'));
  m.cerrarVentana();
  soltar();
  await asentar();
  assert.deepEqual(m.sucesos, [['cerrada'], ['cambiada', 'INC1', CON_ANTECEDENTES], ['aviso', AVISO_ANTECEDENTES]]);
});

test('desde la caja + de los antecedentes se abre en Buscar antecedentes, con Añadir al grupo abierto para volver', async (t) => {
  const m = await montar(t, { primerPaso: 3 });
  assert.deepEqual([pasoDe(m), titulo(m), estados(m), m.boton('terminar') !== null], ['3', 'Buscar antecedentes', ['hecho', 'abierto', 'actual'], true]);
});

test('se pinta en el hueco de la pestaña; sin hueco no se abre ni busca nada', async (t) => {
  const m = await montar(t);
  const enElHueco = m.boton('hueco').contains(m.formulario());
  m.cerrarVentana();
  m.anadir.cerrar();
  m.raiz.querySelector(conMarca('hueco')).remove();
  m.anadir.abrir({ id: 'INC1' }, m.cerrarVentana, 2);
  await asentar();
  m.anadir.cerrar();
  assert.deepEqual([enElHueco, m.formulario(), enviados(m).length, m.sucesos], [true, null, 1, [['cerrada'], ['salida', 'INC1']]]);
});

const visibles = (m, ...marcas) => marcas.map((marca) => !m.boton(marca).hidden);

const cambiar = (m, valor, marcada) => {
  const casilla = m.raiz.querySelector(`[data-candidata="${valor}"]`);
  casilla.checked = marcada;
  casilla.dispatchEvent(new window.Event('change', { bubbles: true }));
};

test('en el 2, el botón negro dice Seguir sin añadir hasta marcar una y entonces Añadir al grupo; al desmarcarla, vuelve', async (t) => {
  const m = await montar(t);
  const sinMarcar = visibles(m, 'seguir-sin-anadir', 'anadir-al-grupo');
  cambiar(m, 'INC3', true);
  const marcada = visibles(m, 'seguir-sin-anadir', 'anadir-al-grupo');
  cambiar(m, 'INC3', false);
  assert.deepEqual([...sinMarcar, ...marcada, ...visibles(m, 'seguir-sin-anadir', 'anadir-al-grupo')], [true, false, false, true, true, false]);
});

test('en el 3, el botón negro dice Sin antecedentes hasta marcar uno y entonces Vincular; Sin antecedentes termina sin ninguno', async (t) => {
  const m = await montar(t, { primerPaso: 3 });
  const sinMarcar = visibles(m, 'sin-antecedentes', 'terminar');
  cambiar(m, 'INC6', true);
  const marcado = visibles(m, 'sin-antecedentes', 'terminar');
  cambiar(m, 'INC6', false);
  clicar(m.boton('sin-antecedentes'));
  await asentar();
  assert.deepEqual([...sinMarcar, ...marcado, enviados(m).at(-1)], [true, false, false, true, ['POST /api/issues/INC1/recurrence/background', { parents: [] }]]);
});

test('lo que cambia fuera del asistente no toca sus botones', async (t) => {
  const m = await montar(t);
  const fuera = document.createElement('input');
  fuera.type = 'checkbox';
  m.raiz.append(fuera);
  fuera.checked = true;
  fuera.dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual(visibles(m, 'seguir-sin-anadir', 'anadir-al-grupo'), [true, false]);
});
