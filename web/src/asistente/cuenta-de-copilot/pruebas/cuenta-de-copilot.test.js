import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar, bien, conPortapapeles, estado, mal, montar, pieza, pulsar } from './ayudantes.js';
import { ANA, CANCELAR, COMO_VA, CUENTA, ENTRAR, EN_MARCHA, SALIR, SIN_ENTRADA, SIN_SESION, USO } from './constantes.js';

test('al entrar en Proveedores IA enseña la cuenta y lo gastado', async (t) => {
  const { abrir, claves } = montar(t, { rutas: { [CUENTA]: bien({ ...ANA, usage: { ...USO, usedPercent: 89 } }) } });
  await abrir();
  assert.deepEqual(estado(), ['ana', 'conn-sub', 'Conectado', 'conn-badge ok']);
  assert.deepEqual([pieza('entrar-en-copilot').textContent, pieza('salir-de-copilot').hidden, pieza('uso-de-copilot').hidden], ['Cambiar de cuenta', false, false]);
  assert.match(pieza('uso-de-copilot').textContent, /30 de 200 peticiones \(89 %\)/);
  const barra = pieza('uso-de-copilot').querySelector('.conn-bar');
  assert.deepEqual([barra.style.getPropertyValue('--used'), barra.classList.contains('high')], ['89%', false]);
  assert.deepEqual(claves(), [CUENTA, COMO_VA]);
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
  let dar;
  const { abrir } = montar(t, { rutas: { [ENTRAR]: () => new Promise((listo) => { dar = listo; }) } });
  await abrir();
  await pulsar('entrar-en-copilot');
  assert.deepEqual([estado()[0], pieza('entrar-en-copilot').disabled], ['Pidiendo el código a GitHub…', true]);
  dar({ status: 200, body: EN_MARCHA });
  await asentar();
});

for (const [caso, entrada, motivo, deja] of [
  ['falla con motivo', { ...SIN_ENTRADA, error: 'No está.' }, 'No está.', false],
  ['falla sin motivo', SIN_ENTRADA, 'No se pudo arrancar el login.', false],
  ['sigue sin código', { ...EN_MARCHA, code: null }, 'No se pudo arrancar el login.', true],
]) {
  test(`si el login ${caso} lo dice y se puede volver a pulsar`, async (t) => {
    const { abrir, claves } = montar(t, { rutas: { [ENTRAR]: bien(entrada), [CANCELAR]: bien(SIN_ENTRADA) } });
    await abrir();
    await pulsar('entrar-en-copilot');
    assert.deepEqual([estado().slice(0, 2), pieza('entrar-en-copilot').disabled, pieza('pasos-de-entrada').hidden], [[motivo, 'conn-sub bad'], false, true]);
    assert.equal(claves().includes(CANCELAR), deja);
  });
}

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

test('al volver con una que aún no tiene código no enseña los pasos', async (t) => {
  const { abrir } = montar(t, { rutas: { [COMO_VA]: bien({ ...EN_MARCHA, code: null }) } });
  await abrir();
  assert.equal(pieza('pasos-de-entrada').hidden, true);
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
