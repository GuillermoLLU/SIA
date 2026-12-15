import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { BUSCANDO_EN_REMEDY, ESPERA_DEL_VINCULO_MS, NADIE_EN_REMEDY, NO_SE_COMPROBO, SIN_APELLIDO, SIN_FOTO_DE_REMEDY, VARIOS_EN_REMEDY } from '../constantes.js';
import { elegir, escribirEn } from './ayudantes.js';
import { abrirAltaConRemedy, conRespuesta, conUno, escribirNombre, indicador } from './ayudantes-vinculo.js';
import { TOMADA_DE_REMEDY } from './constantes.js';

test('el nombre se escribe en mayúsculas sin mover el cursor; el email no cambia', async (t) => {
  const { ficha } = await abrirAltaConRemedy(t, conUno);
  const campo = escribirNombre(ficha(), 'javier varela', 3);
  escribirEn(ficha().querySelector('[data-new="email"]'), 'Javier@SIA.test');
  assert.deepEqual([campo.value, campo.selectionStart, ficha().querySelector('[data-new="email"]').value], ['JAVIER VARELA', 3, 'Javier@SIA.test']);
});

test('al abrir y sin apellido, pide nombre y primer apellido y no pregunta a Remedy', async (t) => {
  const { ficha, preguntas } = await abrirAltaConRemedy(t, conUno);
  const inicio = indicador(ficha());
  escribirNombre(ficha(), 'javier');
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
  await asentar();
  assert.deepEqual([inicio, indicador(ficha()), preguntas()], [['', SIN_APELLIDO, SIN_APELLIDO], ['', SIN_APELLIDO, SIN_APELLIDO], 0]);
});

test('con nombre y apellido busca, espera a que se deje de escribir y pregunta una sola vez por lo último; con uno, vinculado', async (t) => {
  const { ficha, preguntas } = await abrirAltaConRemedy(t, conUno);
  escribirNombre(ficha(), 'javier varela');
  const buscando = indicador(ficha());
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS - 1);
  escribirNombre(ficha(), 'javier varela gonzález');
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
  await asentar();
  const texto = 'Vinculado con las issues de Remedy de JAVIER VARELA GONZALEZ.';
  assert.deepEqual([buscando, preguntas(), indicador(ficha())], [['', BUSCANDO_EN_REMEDY, BUSCANDO_EN_REMEDY], 1, ['ok', texto, texto]]);
});

for (const [caso, respuesta, esperado] of [
  ['con varios, avisa sin nombres', conRespuesta({ taken: TOMADA_DE_REMEDY, matches: 2, name: null }), ['aviso', VARIOS_EN_REMEDY]],
  ['sin nadie, avisa de que no se vinculará', conRespuesta({ taken: TOMADA_DE_REMEDY, matches: 0, name: null }), ['aviso', NADIE_EN_REMEDY]],
  ['sin foto, dice que no se puede comprobar', conRespuesta({ taken: null, matches: 0, name: null }), ['', SIN_FOTO_DE_REMEDY]],
  ['si el bridge no responde bien, avisa con su motivo', conRespuesta({ error: 'Error interno.' }, 500), ['aviso', `${NO_SE_COMPROBO}Error interno.`]],
]) {
  test(`el indicador ${caso}`, async (t) => {
    const { ficha } = await abrirAltaConRemedy(t, respuesta);
    escribirNombre(ficha(), 'javier varela');
    t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
    await asentar();
    assert.deepEqual(indicador(ficha()).slice(0, 2), esperado);
  });
}

test('una respuesta que llega después de volver a escribir no se pinta', async (t) => {
  let responder;
  const { ficha } = await abrirAltaConRemedy(t, () => new Promise((listo) => { responder = listo; }));
  escribirNombre(ficha(), 'javier varela');
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
  await asentar();
  escribirNombre(ficha(), 'javier');
  responder({ status: 200, body: { taken: TOMADA_DE_REMEDY, matches: 1, name: 'JAVIER VARELA GONZALEZ' } });
  await asentar();
  assert.deepEqual(indicador(ficha()).slice(0, 2), ['', SIN_APELLIDO]);
});

test('volver a la lista antes de que llegue la respuesta no pinta nada ni falla', async (t) => {
  const { ficha, vista, preguntas } = await abrirAltaConRemedy(t, conUno);
  escribirNombre(ficha(), 'javier varela');
  vista.reset();
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
  await asentar();
  assert.deepEqual([preguntas(), ficha().hidden, indicador(ficha()).slice(0, 2)], [1, true, ['', BUSCANDO_EN_REMEDY]]);
});

test('cancelar y abrir otra alta antes de que llegue la respuesta no pinta en la nueva lo de la anterior', async (t) => {
  const { ficha, raiz, preguntas } = await abrirAltaConRemedy(t, conUno);
  escribirNombre(ficha(), 'javier varela gonzalez');
  ficha().querySelector('[data-new-cancel]').click();
  raiz.querySelector('[data-act="new"]').click();
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
  await asentar();
  assert.deepEqual([preguntas(), ficha().querySelector('[data-new="name"]').value, indicador(ficha()).slice(0, 2)], [1, '', ['', SIN_APELLIDO]]);
});

test('elegir otro rol repinta el alta y conserva lo que dice el indicador', async (t) => {
  const { ficha } = await abrirAltaConRemedy(t, conUno);
  escribirNombre(ficha(), 'javier varela gonzalez');
  t.mock.timers.tick(ESPERA_DEL_VINCULO_MS);
  await asentar();
  await elegir(ficha(), 'rol-del-alta', 'r-admin');
  assert.deepEqual(indicador(ficha())[0], 'ok');
});
