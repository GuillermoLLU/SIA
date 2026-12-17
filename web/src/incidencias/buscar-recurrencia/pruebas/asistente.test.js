import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO_ANTECEDENTES, ELIGE_LA_PADRE } from '../constantes.js';
import { clicar, enviados, escribirProblema, estados, mandar, marcar, montar, titulo } from './ayudantes.js';
import { CANDIDATAS, CON_ANTECEDENTES, FAMILIA } from './constantes.js';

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
  assert.deepEqual(m.sucesos, [['cerrada'], ['salida', 'INC1'], ['aviso', 'Esa issue no es tuya.']]);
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

test('se pinta en el hueco de la pestaña; sin hueco no se abre ni busca nada', async (t) => {
  const m = await montar(t);
  const enElHueco = m.boton('hueco').contains(m.formulario());
  m.cerrarVentana();
  m.busqueda.cerrar();
  m.raiz.querySelector(conMarca('hueco')).remove();
  m.busqueda.abrir({ id: 'INC1' }, m.cerrarVentana);
  await asentar();
  m.busqueda.cerrar();
  assert.deepEqual([enElHueco, m.formulario(), enviados(m).length, m.sucesos], [true, null, 1, [['cerrada'], ['salida', 'INC1']]]);
});

const elegir = (m, valor) => {
  marcar(m, valor);
  m.raiz.querySelector(`[data-candidata="${valor}"]`).dispatchEvent(new window.Event('change', { bubbles: true }));
};

test('en el paso 1, el botón negro dice Ninguna hasta elegir una padre y entonces Vincular; al volver desde la serie, sigue con lo elegido', async (t) => {
  const m = await montar(t);
  const sinElegir = [m.boton('ninguna').hidden, m.boton('vincular').hidden];
  elegir(m, 'INC2');
  const elegida = [m.boton('ninguna').hidden, m.boton('vincular').hidden];
  m.boton('vincular').hidden = true;
  clicar(m.boton('ninguna'));
  clicar(m.raiz.querySelector('li[data-ir-a-paso="1"] span'));
  m.raiz.querySelector('input[name=child]').dispatchEvent(new window.Event('change', { bubbles: true }));
  assert.deepEqual([...sinElegir, ...elegida, m.boton('ninguna').hidden, m.boton('vincular').hidden], [false, true, true, false, true, false]);
});

const visibles = (m, ...marcas) => marcas.map((marca) => !m.boton(marca).hidden);

const desmarcar = (m, valor) => {
  m.raiz.querySelector(`[data-candidata="${valor}"]`).checked = false;
  m.raiz.querySelector(`[data-candidata="${valor}"]`).dispatchEvent(new window.Event('change', { bubbles: true }));
};

test('en el paso 2, el botón negro dice No hay recurrencia hasta marcar una y entonces Crear grupo; al desmarcarla, vuelve a No hay recurrencia', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  const sinMarcar = visibles(m, 'sin-recurrencia', 'crear-grupo');
  elegir(m, 'INC3');
  const marcada = visibles(m, 'sin-recurrencia', 'crear-grupo');
  desmarcar(m, 'INC3');
  assert.deepEqual([...sinMarcar, ...marcada, ...visibles(m, 'sin-recurrencia', 'crear-grupo')], [true, false, false, true, true, false]);
});

test('en el paso 3, el botón negro dice Sin antecedentes hasta marcar uno y entonces Terminar; sin marcar, termina sin antecedentes', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  clicar(m.boton('sin-recurrencia'));
  await asentar();
  const sinMarcar = visibles(m, 'sin-antecedentes', 'terminar');
  elegir(m, 'INC6');
  const marcado = visibles(m, 'sin-antecedentes', 'terminar');
  desmarcar(m, 'INC6');
  mandar(m.formulario());
  await asentar();
  assert.deepEqual([...sinMarcar, ...marcado, enviados(m).at(-1)], [true, false, false, true, ['POST /api/issues/INC1/recurrence/background', { parents: [] }]]);
});

const pulsar = (elemento, opciones = {}) => {
  const evento = new window.MouseEvent('click', { bubbles: true, cancelable: true, ...opciones });
  elemento.dispatchEvent(evento);
  return evento;
};

test('la padre elegida se desmarca al pulsar otra vez su ficha y vuelve Ninguna; ni el botón redondo, ni un doble clic,, ni un clic ya atendido la desmarcan', async (t) => {
  const m = await montar(t);
  const radio = m.raiz.querySelector('[data-candidata="INC2"]');
  const ficha = radio.closest('.iss-rec-item').querySelector('.iss-code');

  elegir(m, 'INC2');
  pulsar(radio);
  pulsar(ficha, { detail: 2 });
  const atendido = new window.MouseEvent('click', { bubbles: true, cancelable: true });
  atendido.preventDefault();
  ficha.dispatchEvent(atendido);
  const sigue = radio.checked;
  const soltada = pulsar(ficha).defaultPrevented;
  assert.deepEqual([sigue, soltada, radio.checked, ...visibles(m, 'ninguna', 'vincular')], [true, true, false, true, false]);
});

test('pulsar la ficha de una suelta o fuera del asistente no desmarca nada', async (t) => {
  const m = await montar(t);
  clicar(m.boton('ninguna'));
  elegir(m, 'INC3');
  const suelta = pulsar(m.raiz.querySelector('[data-candidata="INC3"]').closest('.iss-rec-item').querySelector('.iss-code')).defaultPrevented;
  const fuera = pulsar(m.boton('ninguna-de-fuera')).defaultPrevented;
  assert.deepEqual([suelta, fuera], [false, false]);
});

const desplegar = (m, candidata) => {
  const detalle = m.raiz.querySelector(`[data-candidata="${candidata}"]`).closest('.iss-rec-item').querySelector('[data-marca="detalle"]');
  detalle.open = !detalle.open;
  detalle.dispatchEvent(new window.Event('toggle'));
  return detalle;
};

const notaDe = (detalle) => detalle.querySelector('[data-marca="nota-del-centro"]');

test('al desplegar Ver detalle, enseña el logo mientras traduce la nota de apertura y luego la traducción; plegar y volver a desplegar no la pide otra vez', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const rutas = { 'GET /api/issues/INC2/translation': () => pendiente.then(() => ({ status: 200, body: { text: 'La PDA <no> va.', translated: true } })) };
  const m = await montar(t, { rutas });
  const detalle = desplegar(m, 'INC2');
  await asentar();
  const mientras = notaDe(detalle).querySelector('[data-marca="logo"]') !== null;
  soltar();
  await asentar();
  desplegar(m, 'INC2');
  desplegar(m, 'INC2');
  await asentar();
  assert.deepEqual([mientras, notaDe(detalle).textContent, detalle.querySelector('[data-marca="sin-traducir"]'), enviados(m).filter(([clave]) => clave.endsWith('/translation')).length], [true, 'La PDA <no> va.', null, 1]);
});

test('si no se ha podido traducir, enseña la nota tal cual y lo dice', async (t) => {
  const rutas = { 'GET /api/issues/INC2/translation': () => ({ status: 200, body: { text: 'Le PDA ne va pas.', translated: false } }) };
  const m = await montar(t, { rutas });
  const detalle = desplegar(m, 'INC2');
  await asentar();
  assert.deepEqual([notaDe(detalle).textContent, detalle.querySelector('[data-marca="sin-traducir"]') !== null], ['Le PDA ne va pas.', true]);
});

test('si el bridge falla, dice por qué en la nota y, al volver a desplegar, lo vuelve a intentar', async (t) => {
  let veces = 0;
  const rutas = { 'GET /api/issues/INC2/translation': () => (veces++ ? { status: 200, body: { text: 'Hola', translated: true } } : { status: 503, body: { error: 'El bridge no responde.' } }) };
  const m = await montar(t, { rutas });
  const detalle = desplegar(m, 'INC2');
  await asentar();
  const fallo = notaDe(detalle).textContent;
  desplegar(m, 'INC2');
  desplegar(m, 'INC2');
  await asentar();
  assert.deepEqual([fallo, notaDe(detalle).textContent], ['El bridge no responde.', 'Hola']);
});

test('plegar, desplegar una sin nota u otro desplegable fuera del asistente no pide traducciones', async (t) => {
  const m = await montar(t);
  const fuera = document.createElement('details');
  fuera.setAttribute('data-marca', 'detalle');
  fuera.innerHTML = '<p data-traducir="INC9"></p>';
  m.raiz.append(fuera);
  fuera.open = true;
  fuera.dispatchEvent(new window.Event('toggle'));
  const sinNota = m.raiz.querySelector('[data-marca="detalle"]:not(:has([data-traducir]))');
  sinNota.open = true;
  sinNota.dispatchEvent(new window.Event('toggle'));
  await asentar();
  assert.equal(enviados(m).filter(([clave]) => clave.endsWith('/translation')).length, 0);
});
