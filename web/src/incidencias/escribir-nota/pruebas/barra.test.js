import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { conMarca } from '../../../ui/pruebas/ayudantes-marcas.js';
import { AVISO, CRECE_HASTA_PX, FALTA_LA_NOTA } from '../constantes.js';
import { altura, clicar, error, escape, escribir, intro, mandar, menus, montar } from './ayudantes.js';
import { ID, NOTA } from './constantes.js';

test('los menús se abren y se cierran con su botón, de uno en uno, y un clic fuera de ellos los cierra', (t) => {
  const m = montar(t);
  const visibilidad = m.barra().querySelector('[data-vis-pick]');
  const etiqueta = m.barra().querySelector('[data-tag-pick]');
  clicar(visibilidad);
  assert.deepEqual([menus(m), visibilidad.getAttribute('aria-expanded')], [[false, true], 'true']);
  clicar(etiqueta);
  assert.deepEqual([menus(m), visibilidad.getAttribute('aria-expanded'), etiqueta.getAttribute('aria-expanded')], [[true, false], 'false', 'true']);
  clicar(etiqueta);
  assert.deepEqual([menus(m), etiqueta.getAttribute('aria-expanded')], [[true, true], 'false']);
  clicar(visibilidad);
  clicar(m.nota());
  assert.deepEqual(menus(m), [true, true]);
  clicar(visibilidad);
  clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.deepEqual(menus(m), [true, true]);
});

test('un doble clic en el botón de un menú lo abre o lo cierra una sola vez: el segundo clic no cuenta', (t) => {
  const m = montar(t);
  const visibilidad = m.barra().querySelector('[data-vis-pick]');
  const etiqueta = m.barra().querySelector('[data-tag-pick]');
  clicar(visibilidad, 1);
  clicar(visibilidad, 2);
  const abierto = [menus(m), visibilidad.getAttribute('aria-expanded')];
  clicar(visibilidad, 1);
  clicar(visibilidad, 2);
  const cerrado = menus(m);
  clicar(etiqueta, 1);
  clicar(etiqueta, 2);
  assert.deepEqual([abierto, cerrado, menus(m), etiqueta.getAttribute('aria-expanded')], [[[false, true], 'true'], [true, true], [true, false], 'true']);
});

test('elegir quién la verá: la marca, cambia el botón, cierra el menú y vuelve a la nota; pública enseña su aviso', (t) => {
  const m = montar(t);
  clicar(m.barra().querySelector('[data-vis-pick]'));
  clicar(m.barra().querySelector('[data-set-vis="public"] b'));
  const marcadas = [...m.barra().querySelectorAll('[data-set-vis]')].map((o) => o.getAttribute('aria-checked'));
  assert.deepEqual([m.barra().dataset.visibility, m.barra().classList.contains('is-public'), m.barra().querySelector('[data-public-hint]').hidden, marcadas, menus(m), document.activeElement === m.nota()], ['public', true, false, ['false', 'false', 'true'], [true, true], true]);
  assert.match(m.barra().querySelector('[data-vis-pick]').innerHTML, /<span>Pública<\/span>/);
  clicar(m.barra().querySelector('[data-set-vis="private"]'));
  assert.deepEqual([m.barra().dataset.visibility, m.barra().classList.contains('is-public'), m.barra().querySelector('[data-public-hint]').hidden], ['private', false, true]);
});

test('elegir una etiqueta la enseña en su ficha con su nombre; quitarla la esconde; las dos vuelven a la nota', (t) => {
  const m = montar(t);
  const ficha = m.barra().querySelector('[data-tag-chip]');
  clicar(m.barra().querySelector('[data-tag-pick]'));
  clicar(m.barra().querySelector('[data-set-tag="ANALISIS"] code'));
  assert.deepEqual([m.barra().dataset.tag, ficha.hidden, ficha.querySelector('[data-tag-name]').textContent, m.barra().querySelector('[data-set-tag="ANALISIS"]').getAttribute('aria-checked'), menus(m), document.activeElement === m.nota()], ['ANALISIS', false, 'Análisis', 'true', [true, true], true]);
  m.nota().blur();
  clicar(ficha.querySelector('[data-tag-clear]'));
  assert.deepEqual([m.barra().dataset.tag, ficha.hidden, ficha.querySelector('[data-tag-name]').textContent, m.barra().querySelector('[data-set-tag="ANALISIS"]').getAttribute('aria-checked'), document.activeElement === m.nota()], ['', true, '', 'false', true]);
});

test('Escape cierra un menú abierto y no sigue; sin menús abiertos, lo deja pasar; fuera de la barra no hace nada', (t) => {
  const m = montar(t);
  const pasan = [];
  document.addEventListener('keydown', (evento) => pasan.push(evento.key));
  clicar(m.barra().querySelector('[data-tag-pick]'));
  const cerrando = escape(m.barra().querySelector('[data-set-tag="ACT"]'));
  assert.deepEqual([cerrando.defaultPrevented, menus(m), pasan], [true, [true, true], []]);
  assert.deepEqual([escape(m.nota()).defaultPrevented, escape(m.raiz.querySelector(conMarca('otra-caja'))).defaultPrevented, pasan], [false, false, ['Escape', 'Escape']]);
  clicar(m.barra().querySelector('[data-vis-pick]'));
  assert.equal(escape(m.raiz.querySelector(conMarca('otra-caja'))).defaultPrevented, false);
  assert.deepEqual(menus(m), [false, true]);
});

test('escribir hace crecer la caja hasta su tope y esconde el aviso de lo que falta', (t) => {
  const m = montar(t);
  mandar(m.barra());
  assert.equal(error(m), FALTA_LA_NOTA);
  altura(m.nota(), 90);
  escribir(m, 'Hola');
  assert.deepEqual([m.nota().style.height, error(m)], ['90px', null]);
  altura(m.nota(), 900);
  escribir(m, 'Hola\n'.repeat(40));
  assert.deepEqual([m.nota().style.height, CRECE_HASTA_PX], ['160px', 160]);
});

test('enviar sin nota, o solo con espacios, dice que falta y no envía; Intro con Mayúsculas no envía', async (t) => {
  const m = montar(t);
  assert.equal(intro(m.nota()).defaultPrevented, true);
  assert.equal(error(m), FALTA_LA_NOTA);
  escribir(m, ' \n\t ');
  assert.equal(mandar(m.barra()).defaultPrevented, true);
  escribir(m, 'Hola');
  assert.equal(intro(m.nota(), true).defaultPrevented, false);
  await asentar();
  assert.deepEqual([error(m), m.llamadas, m.sucesos, m.enviar().disabled], [null, [], [], false]);
});

test('Intro envía: apaga Enviar mientras deja la nota con quién la verá y su etiqueta; después la barra vuelve a interna y sin etiqueta, Seguimiento se pone al día y avisa', async (t) => {
  let soltar;
  const pendiente = new Promise((listo) => { soltar = listo; });
  const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => pendiente.then(() => ({ status: 200, body: { id: 'n1' } })) } });
  clicar(m.barra().querySelector('[data-set-vis="public"]'));
  clicar(m.barra().querySelector('[data-set-tag="ANALISIS"]'));
  altura(m.nota(), 60);
  escribir(m, NOTA);
  intro(m.nota());
  intro(m.nota());
  mandar(m.barra());
  await asentar();
  assert.deepEqual([m.enviar().disabled, m.llamadas.map(({ clave, cuerpo }) => [clave, cuerpo]), m.sucesos], [true, [[`POST /api/issues/${ID}/notes`, { body: 'La PDA 3 vuelve a coger red.', visibility: 'public', tag: 'ANALISIS' }]], []]);
  altura(m.nota(), 42);
  soltar();
  await asentar();
  assert.deepEqual([m.nota().value, m.nota().style.height, m.barra().dataset.visibility, m.barra().dataset.tag, m.barra().querySelector('[data-tag-chip]').hidden, m.barra().querySelector('[data-public-hint]').hidden, m.enviar().disabled], ['', '42px', 'internal', '', true, true, false]);
  assert.deepEqual(m.sucesos, [['anotada'], ['aviso', AVISO]]);
});

test('sin etiqueta, la nota va sin ella', async (t) => {
  const m = montar(t);
  escribir(m, 'Hola');
  mandar(m.barra());
  await asentar();
  assert.deepEqual(m.llamadas.map(({ cuerpo }) => cuerpo), [{ body: 'Hola', visibility: 'internal', tag: null }]);
});

test('si el bridge no la deja, avisa con su motivo, conserva lo escrito y vuelve a encender Enviar', async (t) => {
  const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => ({ status: 400, body: { error: 'La nota necesita texto, hasta 4.000 caracteres.' } }) } });
  escribir(m, 'x'.repeat(4001));
  mandar(m.barra());
  await asentar();
  assert.deepEqual([m.sucesos, m.nota().value.length, m.enviar().disabled], [[['aviso', 'La nota necesita texto, hasta 4.000 caracteres.']], 4001, false]);
});

test('lo que se escribe, se teclea o se envía fuera de la barra no la toca', async (t) => {
  const m = montar(t);
  const otra = m.raiz.querySelector(conMarca('otra-caja'));
  mandar(m.barra());
  otra.dispatchEvent(new window.Event('input', { bubbles: true }));
  const tecleado = intro(otra);
  const enviado = mandar(m.raiz.querySelector(conMarca('otro-formulario')));
  clicar(m.raiz.querySelector(conMarca('fuera')));
  await asentar();
  assert.deepEqual([error(m), tecleado.defaultPrevented, enviado.defaultPrevented, m.llamadas], [FALTA_LA_NOTA, false, false, []]);
});

test('sin la barra en la mesa, un clic no falla', (t) => {
  const m = montar(t);
  m.raiz.querySelector('[data-wpanel="notes"]').innerHTML = '';
  clicar(m.raiz.querySelector(conMarca('fuera')));
  assert.equal(m.barra(), null);
});

for (const [respuesta, sucesos] of [
  [{ id: 'n1', remedy: true }, [['anotada'], ['aviso', 'Nota añadida, también en Remedy.']]],
  [{ id: 'n1', remedy: false, warning: 'Nota guardada en SIA, pero no en Remedy: caído' }, [['anotada'], ['aviso', 'Nota guardada en SIA, pero no en Remedy: caído']]],
  [{ id: 'n1', remedy: true, started: true }, [['empezada', ID], ['aviso', 'Nota añadida en Remedy: la incidencia pasa a En curso.']]],
]) {
  test(`anotada con ${JSON.stringify(respuesta)}: ${sucesos[0][0]} y lo dice`, async (t) => {
    const m = montar(t, { rutas: { [`POST /api/issues/${ID}/notes`]: () => ({ status: 200, body: respuesta }) } });
    escribir(m, 'Hola');
    mandar(m.barra());
    await asentar();
    assert.deepEqual(m.sucesos, sucesos);
  });
}
