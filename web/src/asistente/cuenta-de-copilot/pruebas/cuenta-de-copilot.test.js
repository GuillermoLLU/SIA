import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aLaEspera, asentar, bien, conPortapapeles, estado, mal, montar, pieza, pulsar } from './ayudantes.js';
import { ANA, CANCELAR, COMO_VA, CUENTA, ENTRAR, EN_MARCHA, SALIR, SIN_ENTRADA, SIN_SESION, USO } from './constantes.js';

test('al entrar en Proveedores IA enseña la cuenta y lo gastado', async (t) => {
  const { abrir, claves } = montar(t, { rutas: { [CUENTA]: bien({ ...ANA, usage: { ...USO, usedPercent: 89 } }) } });
  await abrir();
  assert.deepEqual(estado(), ['ana', 'conn-sub', 'Conectado', 'conn-badge ok']);
  assert.deepEqual([pieza('entrar-en-copilot').textContent, pieza('salir-de-copilot').hidden, pieza('uso-de-copilot').hidden], ['Cambiar de cuenta', false, false]);
  assert.match(pieza('uso-de-copilot').textContent, /30 de 200 peticiones \(89 %\)/);
  const barra = pieza('uso-de-copilot').querySelector('.conn-bar');
  assert.deepEqual([barra.style.getPropertyValue('--used'), barra.classList.contains('high')], ['89%', false]);
  assert.deepEqual(claves(), [COMO_VA, CUENTA]);
});

test('desde el 90 % lo gastado se señala', async (t) => {
  const { abrir } = montar(t, { rutas: { [CUENTA]: bien({ ...ANA, usage: { ...USO, usedPercent: 90 } }) } });
  await abrir();
  assert.equal(pieza('uso-de-copilot').querySelector('.conn-bar').classList.contains('high'), true);
});

test('en otra sección no pide nada', async (t) => {
  const { abrir, claves } = montar(t);
  await abrir('seguridad');
  assert.deepEqual(claves(), []);
});

test('sin sesión no se ofrece salir ni se enseña lo gastado', async (t) => {
  const { abrir } = montar(t);
  await abrir();
  assert.deepEqual(estado(), ['Copilot no tiene sesión: inicia sesión para abrir chats.', 'conn-sub', 'Sin sesión', 'conn-badge bad']);
  assert.deepEqual([pieza('salir-de-copilot').hidden, pieza('uso-de-copilot').hidden, pieza('pasos-de-entrada').hidden], [true, true, true]);
});

test('con el bridge sin arrancar lo dice', async (t) => {
  const { abrir } = montar(t, { rutas: { [CUENTA]: mal('x'), [COMO_VA]: mal('x') } });
  await abrir();
  assert.deepEqual(estado(), ['No se pudo comprobar (bridge sin arrancar).', 'conn-sub bad', 'Sin comprobar', 'conn-badge']);
});

test('entrar enseña el código y los pasos, y solo pide uno aunque se pulse dos veces', async (t) => {
  const { abrir, claves } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  await abrir();
  pieza('entrar-en-copilot').click();
  await pulsar('entrar-en-copilot');
  assert.deepEqual([pieza('codigo-de-entrada').textContent, pieza('abrir-github').getAttribute('href'), pieza('pasos-de-entrada').hidden, pieza('entrar-en-copilot').disabled], ['AB12-CD34', 'https://github.com/login/device', false, true]);
  assert.equal(estado()[0], 'Mete el código en GitHub para terminar.');
  assert.equal(claves().filter((clave) => clave === ENTRAR).length, 1);
});

test('sin dirección lleva a la de GitHub', async (t) => {
  const { abrir } = montar(t, { rutas: { [ENTRAR]: bien({ ...EN_MARCHA, url: null }) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  assert.equal(pieza('abrir-github').getAttribute('href'), 'https://github.com/login/device');
});

test('mientras pide el código lo dice', async (t) => {
  const pedido = aLaEspera();
  const { abrir } = montar(t, { rutas: { [ENTRAR]: pedido.ruta } });
  await abrir();
  await pulsar('entrar-en-copilot');
  assert.deepEqual([estado()[0], pieza('entrar-en-copilot').disabled], ['Pidiendo el código a GitHub…', true]);
  pedido.dar(EN_MARCHA);
  await asentar();
});

test('si el login falla dice el motivo y se puede volver a pulsar', async (t) => {
  const { abrir } = montar(t, { rutas: { [ENTRAR]: bien({ ...SIN_ENTRADA, error: 'No está.' }) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  assert.deepEqual([estado().slice(0, 2), pieza('entrar-en-copilot').disabled, pieza('pasos-de-entrada').hidden], [['No está.', 'conn-sub bad'], false, true]);
});

test('si falla mientras aún se comprueba la cuenta, el motivo se queda', async (t) => {
  const cuenta = aLaEspera();
  const { abrir, red } = montar(t, { rutas: { [CUENTA]: cuenta.ruta, [ENTRAR]: bien({ ...SIN_ENTRADA, error: 'No está.' }) } });
  await abrir();
  red[CUENTA] = bien(ANA);
  await pulsar('entrar-en-copilot');
  cuenta.dar(SIN_SESION);
  await asentar();
  assert.deepEqual(estado(), ['No está.', 'conn-sub bad', 'Conectado', 'conn-badge ok']);
});

test('tras fallar se puede volver a pulsar aunque aún se compruebe la cuenta', async (t) => {
  const cuenta = aLaEspera();
  const { abrir, red, claves } = montar(t, { rutas: { [ENTRAR]: bien({ ...SIN_ENTRADA, error: 'No está.' }) } });
  await abrir();
  red[CUENTA] = cuenta.ruta;
  await pulsar('entrar-en-copilot');
  red[ENTRAR] = bien(EN_MARCHA);
  await pulsar('entrar-en-copilot');
  assert.deepEqual([claves().filter((clave) => clave === ENTRAR).length, pieza('pasos-de-entrada').hidden], [2, false]);
});

test('tras cancelar se puede pedir otro y cancelarlo aunque aún se compruebe la cuenta', async (t) => {
  const cuenta = aLaEspera();
  const { abrir, red, claves } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA), [CANCELAR]: bien(SIN_ENTRADA) } });
  await abrir();
  red[CUENTA] = cuenta.ruta;
  for (const marca of ['entrar-en-copilot', 'cancelar-entrada', 'entrar-en-copilot', 'cancelar-entrada']) await pulsar(marca);
  assert.deepEqual([claves().filter((clave) => clave === CANCELAR).length, pieza('pasos-de-entrada').hidden], [2, true]);
});

test('tras no poder salir se puede volver a pulsar aunque aún se compruebe la cuenta', async (t) => {
  const cuenta = aLaEspera();
  const { abrir, red, claves } = montar(t, { rutas: { [CUENTA]: bien(ANA), [SALIR]: bien({ ok: false }) } });
  await abrir();
  red[CUENTA] = cuenta.ruta;
  await pulsar('salir-de-copilot');
  await pulsar('salir-de-copilot');
  assert.equal(claves().filter((clave) => clave === SALIR).length, 2);
});

test('si se pide mientras aún se comprueba la cuenta, los pasos siguen dichos', async (t) => {
  const cuenta = aLaEspera();
  const { abrir } = montar(t, { rutas: { [CUENTA]: cuenta.ruta, [ENTRAR]: bien(EN_MARCHA) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  cuenta.dar(ANA);
  await asentar();
  assert.deepEqual([estado()[0], estado()[2], pieza('pasos-de-entrada').hidden], ['Mete el código en GitHub para terminar.', 'Conectado', false]);
});

test('una comprobación vieja no tapa a una nueva', async (t) => {
  const vieja = aLaEspera();
  const { abrir, red, esperar } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  red[CUENTA] = vieja.ruta;
  await abrir();
  Object.assign(red, { [CUENTA]: bien(ANA), [COMO_VA]: bien({ ...EN_MARCHA, running: false, ok: true }) });
  await esperar(2000);
  vieja.dar(SIN_SESION);
  await asentar();
  assert.deepEqual([estado()[0], estado()[2]], ['ana', 'Conectado']);
});

test('si no se puede pedir el código lo dice', async (t) => {
  const { abrir } = montar(t, { rutas: { [ENTRAR]: mal('Error interno.') } });
  await abrir();
  await pulsar('entrar-en-copilot');
  assert.deepEqual([estado().slice(0, 2), pieza('entrar-en-copilot').disabled], [['Error interno.', 'conn-sub bad'], false]);
});

test('mira cada 2 segundos, y al autorizar en GitHub ha entrado', async (t) => {
  const { red, abrir, esperar, avisos, claves } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  red[COMO_VA] = bien(EN_MARCHA);
  await esperar(1999);
  const antes = claves().length;
  await esperar(1);
  assert.deepEqual([claves().length, pieza('pasos-de-entrada').hidden], [antes + 1, false]);
  Object.assign(red, { [COMO_VA]: bien({ ...EN_MARCHA, running: false, ok: true }), [CUENTA]: bien(ANA) });
  await esperar(2000);
  assert.deepEqual([avisos, estado()[0], pieza('pasos-de-entrada').hidden, pieza('entrar-en-copilot').disabled], [[['Sesión iniciada en Copilot']], 'ana', true, false]);
  const alEntrar = claves().length;
  await esperar(4000);
  assert.equal(claves().length, alEntrar);
});

test('si no se puede mirar, lo vuelve a intentar', async (t) => {
  const { red, abrir, esperar } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  red[COMO_VA] = mal('x');
  await esperar(2000);
  assert.equal(pieza('pasos-de-entrada').hidden, false);
});

for (const [error, dicho] of [['El código ha caducado.', 'El código ha caducado.'], ['Cancelado.', 'Copilot no tiene sesión: inicia sesión para abrir chats.'], [null, 'Copilot no tiene sesión: inicia sesión para abrir chats.']]) {
  test(`si acaba con ${JSON.stringify(error)} dice «${dicho}»`, async (t) => {
    const { red, abrir, esperar, avisos } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
    await abrir();
    await pulsar('entrar-en-copilot');
    red[COMO_VA] = bien({ ...EN_MARCHA, running: false, error });
    await esperar(2000);
    assert.deepEqual([estado()[0], avisos, pieza('pasos-de-entrada').hidden], [dicho, [], true]);
  });
}

test('al volver con la entrada a medias sigue por donde iba', async (t) => {
  const { abrir, esperar, red } = montar(t, { rutas: { [COMO_VA]: bien(EN_MARCHA) } });
  await abrir();
  assert.deepEqual([pieza('codigo-de-entrada').textContent, pieza('pasos-de-entrada').hidden], ['AB12-CD34', false]);
  Object.assign(red, { [COMO_VA]: bien({ ...EN_MARCHA, running: false, ok: true }), [CUENTA]: bien(ANA) });
  await esperar(2000);
  assert.equal(estado()[0], 'ana');
});

test('al volver con una que aún no tiene código lo dice, y al llegar lo enseña', async (t) => {
  const { abrir, esperar, red } = montar(t, { rutas: { [COMO_VA]: bien({ ...EN_MARCHA, code: null }) } });
  await abrir();
  assert.deepEqual([estado()[0], pieza('entrar-en-copilot').disabled, pieza('pasos-de-entrada').hidden], ['Pidiendo el código a GitHub…', true, true]);
  red[COMO_VA] = bien(EN_MARCHA);
  await esperar(2000);
  assert.deepEqual([pieza('codigo-de-entrada').textContent, pieza('pasos-de-entrada').hidden], ['AB12-CD34', false]);
});

test('reabrir la sección mientras se pide el código no tapa que se está pidiendo', async (t) => {
  const pedido = aLaEspera();
  const { abrir } = montar(t, { rutas: { [ENTRAR]: pedido.ruta } });
  await abrir();
  await pulsar('entrar-en-copilot');
  await abrir();
  assert.deepEqual([estado()[0], pieza('entrar-en-copilot').disabled], ['Pidiendo el código a GitHub…', true]);
  pedido.dar(EN_MARCHA);
  await asentar();
  assert.equal(pieza('pasos-de-entrada').hidden, false);
});

test('reabrir la sección con los pasos a la vista los deja y sigue mirando', async (t) => {
  const { abrir, red, esperar } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  await abrir();
  assert.deepEqual([estado()[0], pieza('pasos-de-entrada').hidden], ['Mete el código en GitHub para terminar.', false]);
  red[COMO_VA] = bien({ ...EN_MARCHA, running: false, error: 'El código ha caducado.' });
  await esperar(2000);
  assert.equal(estado()[0], 'El código ha caducado.');
});

test('lo que se miraba al cancelar no vuelve a enseñar los pasos', async (t) => {
  const mirada = aLaEspera();
  const { abrir, red, esperar } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA), [CANCELAR]: bien(SIN_ENTRADA) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  red[COMO_VA] = mirada.ruta;
  await esperar(2000);
  await pulsar('cancelar-entrada');
  mirada.dar(EN_MARCHA);
  await asentar();
  assert.deepEqual([pieza('pasos-de-entrada').hidden, pieza('entrar-en-copilot').disabled], [true, false]);
});

for (const [caso, ruta] of [['se cancela', bien({ ...EN_MARCHA, running: false, error: 'Cancelado.' })], ['ya no corría', mal('x')]]) {
  test(`cancelar, cuando ${caso}, quita los pasos y vuelve a la cuenta`, async (t) => {
    const { abrir, esperar, claves } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA), [CANCELAR]: ruta } });
    await abrir();
    await pulsar('entrar-en-copilot');
    await pulsar('cancelar-entrada');
    assert.deepEqual([pieza('pasos-de-entrada').hidden, pieza('entrar-en-copilot').disabled, estado()[0]], [true, false, 'Copilot no tiene sesión: inicia sesión para abrir chats.']);
    const antes = claves().length;
    await esperar(4000);
    assert.equal(claves().length, antes);
  });
}

test('salir pide confirmarlo y cierra la sesión una sola vez', async (t) => {
  const { red, abrir, confirmaciones, claves } = montar(t, { rutas: { [CUENTA]: bien(ANA), [SALIR]: bien({ ok: true }) } });
  await abrir();
  red[CUENTA] = bien(SIN_SESION);
  pieza('salir-de-copilot').click();
  await pulsar('salir-de-copilot');
  assert.deepEqual(confirmaciones.map(([titulo, , boton]) => [titulo, boton]), [['Cerrar la sesión de Copilot', 'Cerrar sesión']]);
  assert.deepEqual([claves().filter((clave) => clave === SALIR).length, estado()[2], pieza('salir-de-copilot').disabled], [1, 'Sin sesión', false]);
});

test('si no se confirma no sale', async (t) => {
  const { abrir, claves } = montar(t, { rutas: { [CUENTA]: bien(ANA) }, confirmar: false });
  await abrir();
  await pulsar('salir-de-copilot');
  assert.equal(claves().includes(SALIR), false);
});

for (const [caso, ruta, dicho] of [['Copilot no deja', bien({ ok: false, error: 'Method not found' }), 'Method not found'], ['no dice por qué', bien({ ok: false }), 'No se pudo cerrar la sesión.'], ['el bridge no responde', mal('Error interno.'), 'Error interno.']]) {
  test(`si ${caso} al salir, lo dice`, async (t) => {
    const { abrir } = montar(t, { rutas: { [CUENTA]: bien(ANA), [SALIR]: ruta } });
    await abrir();
    await pulsar('salir-de-copilot');
    assert.deepEqual(estado().slice(0, 2), [dicho, 'conn-sub bad']);
  });
}

test('copiar copia el código y lo dice', async (t) => {
  const { abrir, avisos } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  const copiados = [];
  conPortapapeles(t, async (texto) => copiados.push(texto));
  await abrir();
  await pulsar('entrar-en-copilot');
  await pulsar('copiar-codigo');
  assert.deepEqual([copiados, avisos], [['AB12-CD34'], [['Código copiado', 1200]]]);
});

test('si no se puede copiar lo dice', async (t) => {
  const { abrir, avisos } = montar(t, { rutas: { [ENTRAR]: bien(EN_MARCHA) } });
  conPortapapeles(t, async () => { throw new Error('no'); });
  await abrir();
  await pulsar('entrar-en-copilot');
  await pulsar('copiar-codigo');
  assert.deepEqual(avisos, [['error', 'No se pudo copiar']]);
});
