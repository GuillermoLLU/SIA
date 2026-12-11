import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { casillas, contador, elegirCompanero, elegirEquipo, enviar, error, escribir, marcar, marcarTodo, modo, montar, pulsar, titulos } from './ayudantes.js';
import { AVISO_EQUIPO_DOS, EN_CURSO_SGA, PREFIJO_TELECO } from './constantes.js';

const REMEDY = ' Pendiente el traspaso en Remedy: aún no está integrado.';

test('abrir pide los compañeros y enseña en curso y escaladas tuyas, sin marcar; el botón de traspasar, apagado', async (t) => {
  const { f, llamadas } = await montar(t);
  const grupos = [...f().querySelectorAll('.tv-group h4')].map((h) => h.textContent);
  assert.deepEqual([llamadas.map(({ clave }) => clave), casillas(f()), contador(f()), grupos, modo(f())], [
    ['GET /api/issues/teammates'], ['INC1', 'INC2', 'INC3', 'INC4'], ['0', false, true], ['En curso2', 'Mis escaladas2', 'Traspasar a'], ['person', 'true', 'false', false, true],
  ]);
});

test('sin nada que traspasar, cada lista lo dice', async (t) => {
  const { f } = await montar(t, { desk: [] });
  assert.deepEqual([...f().querySelectorAll('.tv-empty')].map((p) => p.textContent), ['Nada en curso.', 'Nada esperando a otros.']);
});

test('una issue sin centro lo enseña con una raya; el texto va escapado', async (t) => {
  const { f } = await montar(t, { desk: [{ ...EN_CURSO_SGA, center: '', text: '<b>PDA</b>' }] });
  assert.deepEqual([f().querySelector('.tv-row .iss-code').textContent, f().querySelector('.tv-row .iss-text').innerHTML], ['—', '&lt;b&gt;PDA&lt;/b&gt;']);
});

test('marcar cuenta y enciende el botón; con todas marcadas, «Seleccionar todo» también; desmarcarlo las quita', async (t) => {
  const { f } = await montar(t);
  marcar(f(), 'INC1');
  assert.deepEqual(contador(f()), ['1', false, false]);
  marcarTodo(f());
  assert.deepEqual([casillas(f()), contador(f())], [['INC1 marcada', 'INC2 marcada', 'INC3 marcada', 'INC4 marcada'], ['4', true, false]]);
  marcar(f(), 'INC2', false);
  assert.deepEqual(contador(f()), ['3', false, false]);
  marcarTodo(f(), false);
  assert.deepEqual(contador(f()), ['0', false, true]);
});

test('elegir un compañero apaga y desmarca las de un origen que no conoce; otro que los conoce todos las vuelve a dejar', async (t) => {
  const { f } = await montar(t);
  marcarTodo(f());
  elegirCompanero(f(), 'u1');
  assert.deepEqual([casillas(f()), contador(f()), titulos(f())], [
    ['INC1 marcada', 'INC2 apagada', 'INC3 marcada', 'INC4 apagada'], ['2', true, false], ['Ana <SGA> no tiene el conocimiento de SISU', 'Ana <SGA> no tiene el conocimiento de SISU'],
  ]);
  marcarTodo(f(), false);
  marcarTodo(f());
  assert.deepEqual(casillas(f()), ['INC1 marcada', 'INC2 apagada', 'INC3 marcada', 'INC4 apagada']);
  elegirCompanero(f(), 'u2');
  assert.deepEqual([casillas(f()), contador(f()), titulos(f())], [['INC1 marcada', 'INC2', 'INC3 marcada', 'INC4'], ['2', false, false], []]);
  elegirCompanero(f(), 'u3');
  assert.deepEqual(titulos(f()), []);
});

test('cambiar a «A otro equipo» deja marcar todas; volver al compañero elegido vuelve a limitarlas', async (t) => {
  const { f } = await montar(t);
  elegirCompanero(f(), 'u1');
  pulsar(f().querySelector('[data-tv-mode="team"] i'));
  marcarTodo(f());
  assert.deepEqual([modo(f()), casillas(f())], [['team', 'false', 'true', true, false], ['INC1 marcada', 'INC2 marcada', 'INC3 marcada', 'INC4 marcada']]);
  pulsar(f().querySelector('[data-tv-mode="person"]'));
  assert.deepEqual([modo(f()), casillas(f())], [['person', 'true', 'false', false, true], ['INC1 marcada', 'INC2 apagada', 'INC3 marcada', 'INC4 apagada']]);
});

test('enviar con algo que falta dice lo primero que falta y no traspasa; tocar el formulario lo esconde', async (t) => {
  const { f, llamadas, sucesos } = await montar(t);
  enviar(f());
  assert.equal(error(f()), 'Marca al menos una issue.');
  marcar(f(), 'INC1');
  assert.equal(error(f()), null);
  const evento = enviar(f());
  assert.deepEqual([evento.defaultPrevented, error(f())], [true, 'Falta: Compañero.']);
  elegirCompanero(f(), 'u1');
  assert.equal(error(f()), null);
  escribir(f(), '   ');
  enviar(f());
  assert.equal(error(f()), 'Falta: Motivo.');
  pulsar(f().querySelector('[data-tv-mode="team"]'));
  assert.equal(error(f()), null);
  escribir(f(), 'Al equipo');
  enviar(f());
  assert.deepEqual([error(f()), llamadas.length, sucesos], ['Falta: Equipo.', 1, []]);
});

test('un motivo de más de 4000 caracteres no se envía y lo dice', async (t) => {
  const { f, llamadas } = await montar(t);
  marcar(f(), 'INC1');
  elegirCompanero(f(), 'u1');
  escribir(f(), 'x'.repeat(4001));
  enviar(f());
  assert.deepEqual([error(f()), llamadas.length], ['El motivo admite hasta 4.000 caracteres.', 1]);
});

test('a un compañero: apaga el botón y traspasa una a una con el motivo limpio; después cierra, pone al día la mesa y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, llamadas, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => pendiente.then(() => ({ status: 200, body: { ok: true } })), 'POST /api/issues/INC3/transfer': () => ({ status: 200, body: { ok: true } }) } });
  const formulario = f();
  marcarTodo(formulario);
  elegirCompanero(formulario, 'u1');
  escribir(formulario, ' Vacaciones. ');
  enviar(formulario);
  await asentar();
  assert.deepEqual([formulario.querySelector('[type=submit]').disabled, llamadas.slice(1).map(({ clave, cuerpo }) => [clave, cuerpo]), sucesos], [true, [['POST /api/issues/INC1/transfer', { to: 'u1', comment: 'Vacaciones.' }]], []]);
  soltar();
  await asentar();
  assert.deepEqual([llamadas.slice(1).map(({ clave }) => clave), sucesos], [['POST /api/issues/INC1/transfer', 'POST /api/issues/INC3/transfer'], [['cerrada'], ['al dia'], ['aviso', `Traspasadas 2 issues a Ana <SGA> en SIA.${REMEDY}`]]]);
});

test('a otro equipo: deja la nota del traspaso en cada una, cierra, pone al día la mesa y avisa', async (t) => {
  const { f, llamadas, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC1/notes': () => ({ status: 200, body: {} }), 'POST /api/issues/INC4/notes': () => ({ status: 200, body: {} }) } });
  marcar(f(), 'INC1');
  marcar(f(), 'INC4');
  pulsar(f().querySelector('[data-tv-mode="team"]'));
  elegirEquipo(f(), 'teleco');
  escribir(f(), 'Red caída');
  enviar(f());
  await asentar();
  assert.deepEqual([llamadas.slice(1).map(({ clave, cuerpo }) => [clave, cuerpo]), sucesos], [
    [['POST /api/issues/INC1/notes', { body: `${PREFIJO_TELECO}Red caída` }], ['POST /api/issues/INC4/notes', { body: `${PREFIJO_TELECO}Red caída` }]],
    [['cerrada'], ['al dia'], ['aviso', AVISO_EQUIPO_DOS]],
  ]);
});

test('si alguna no se traspasa, sigue con las demás, cierra y avisa en rojo de cuáles y por qué', async (t) => {
  const { f, sucesos } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => ({ status: 403, body: { error: 'Ya no es tuya.' } }), 'POST /api/issues/INC3/transfer': () => ({ status: 200, body: { ok: true } }) } });
  marcar(f(), 'INC1');
  marcar(f(), 'INC3');
  elegirCompanero(f(), 'u1');
  escribir(f(), 'Turno');
  enviar(f());
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['al dia'], ['fallo', `Traspasadas 1 de 2. No se traspasaron INC1: Ya no es tuya.${REMEDY}`]]);
});

test('si la ventana se cierra mientras traspasa, termina igual: no vuelve a cerrar, pone al día la mesa y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const { f, sucesos, cerrarLaVentana } = await montar(t, { rutas: { 'POST /api/issues/INC1/transfer': () => pendiente.then(() => ({ status: 500, body: { error: 'Caída.' } })) } });
  marcar(f(), 'INC1');
  elegirCompanero(f(), 'u1');
  escribir(f(), 'Turno');
  enviar(f());
  await asentar();
  cerrarLaVentana();
  soltar();
  await asentar();
  assert.deepEqual(sucesos, [['cerrada'], ['al dia'], ['fallo', 'Traspasadas 0 de 1. No se traspasaron INC1: Caída.']]);
});

test('el botón de la tarjeta Hoy abre la ventana una vez y se apaga mientras; si no se puede abrir, avisa con el motivo', async (t) => {
  let soltar;
  const abriendo = new Promise((listo) => { soltar = listo; });
  const aperturas = [];
  const { raiz, varias, sucesos } = await montar(t, { alAbrir: () => { aperturas.push('abre'); return abriendo; } });
  raiz.insertAdjacentHTML('beforeend', varias.botonHtml());
  const boton = raiz.querySelector(conMarca('abrir-traspasar-varias'));
  pulsar(boton);
  assert.deepEqual([aperturas, boton.disabled, boton.textContent], [['abre'], true, 'Traspasar']);
  soltar();
  await asentar();
  assert.equal(boton.disabled, false);
  const fallida = await montar(t, { alAbrir: async () => { throw new Error('Sin red.'); } });
  fallida.raiz.insertAdjacentHTML('beforeend', fallida.varias.botonHtml());
  pulsar(fallida.raiz.querySelector(conMarca('abrir-traspasar-varias')));
  await asentar();
  assert.deepEqual([sucesos, fallida.sucesos], [[], [['fallo', 'No se ha podido abrir el traspaso: Sin red.']]]);
});

test('lo que se pulsa, escribe o envía fuera de la ventana no la toca', async (t) => {
  const { raiz, f, llamadas } = await montar(t);
  pulsar(raiz.querySelector('[data-tv-mode="team"]:not(form [data-tv-mode])'));
  const fuera = raiz.querySelector('input[name="to"]');
  fuera.dispatchEvent(new window.Event('input', { bubbles: true }));
  fuera.dispatchEvent(new window.Event('change', { bubbles: true }));
  raiz.querySelector('[data-act-form="otra"]').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
  pulsar(raiz);
  assert.deepEqual([modo(f()), contador(f()), llamadas.length], [['person', 'true', 'false', false, true], ['0', false, true], 1]);
});

test('cerrar dos veces no falla: la segunda ya no tiene nada que soltar', async (t) => {
  const { varias, sucesos } = await montar(t);
  varias.cerrar();
  varias.cerrar();
  assert.deepEqual(sucesos, []);
});
