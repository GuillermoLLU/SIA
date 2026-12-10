import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ENLACES, NO_EDITA, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';
import { editar } from './ayudantes.js';
import { AHORA, CAMPOS_EN_EL_LIMITE, CAMPOS_NO_VALIDOS, CON_ID_LARGO, CON_WIKI, IDS_NO_VALIDOS, NO_EXISTE, SIN_ACCESO_AL_CONOCIMIENTO, SIN_ACCESO_AL_ENLACE, TITULO_REPETIDO } from './constantes.js';

test('cambia lo que llega, conserva lo que no, sin espacios alrededor, y apunta cuándo', async (t) => {
  const { respuesta, tablas } = await editar(t, { title: '  Jira nuevo ', image: 'data:image/png;base64,iVBO' });
  const esperado = { ...ENLACES[0], title: 'Jira nuevo', image: 'data:image/png;base64,iVBO', updated_at: AHORA };
  assert.deepEqual(respuesta, { status: 200, body: esperado });
  assert.deepEqual(tablas.project_links, [esperado, ENLACES[1], ENLACES[2]]);
});

test('con la imagen y las notas a nulo, las quita', async (t) => {
  const { respuesta } = await editar(t, { image: null, notes: null });
  assert.deepEqual(respuesta.body, { ...ENLACES[0], notes: null, updated_at: AHORA });
});

test('lo mueve a otro proyecto que ve quien llama', async (t) => {
  const { respuesta } = await editar(t, { project_id: 2 });
  assert.deepEqual(respuesta.body, { ...ENLACES[0], project_id: 2, updated_at: AHORA });
});

test('su mismo título, aunque cambien las mayúsculas, vale', async (t) => {
  assert.equal((await editar(t, { title: 'JIRA' })).respuesta.status, 200);
});

for (const [cuerpo, opciones, respuesta] of [
  [{ title: 'confluence', project_id: 2 }, {}, { status: 409, body: { error: TITULO_REPETIDO } }],
  [{ project_id: 3 }, {}, { status: 403, body: { error: SIN_ACCESO_AL_CONOCIMIENTO } }],
  [{ project_id: null }, {}, { status: 403, body: { error: SIN_ACCESO_AL_CONOCIMIENTO } }],
  [{ title: 'Visible' }, { id: 2 }, { status: 403, body: { error: SIN_ACCESO_AL_ENLACE } }],
  [{ title: 'Nada' }, { id: 99 }, { status: 403, body: { error: SIN_ACCESO_AL_ENLACE } }],
  [{ title: ' ' }, {}, { status: 400, body: { error: 'el título no puede estar vacío' } }],
  [{ title: null }, {}, { status: 400, body: { error: 'el título no puede estar vacío' } }],
  [{ url: 'ftp://jira.test' }, {}, { status: 400, body: { error: 'la URL tiene que empezar por http:// o https://' } }],
  [{ title: 'Nuevo' }, { perms: SOLO_LECTURA }, { status: 403, body: { error: NO_EDITA } }],
  [{ title: 'Nuevo' }, { perms: null }, { status: 403, body: { error: NO_EDITA } }],
  [{ title: 'Nuevo' }, { fallos: [['GET', 'project_links']] }, { status: 503, body: { error: 'GET project_links: la base no deja' } }],
  [{ title: 'Nuevo' }, { fallos: [['PATCH', 'project_links']] }, { status: 503, body: { error: 'PATCH project_links: la base no deja' } }],
  ...IDS_NO_VALIDOS.map((id) => [{ title: 'Nuevo' }, { id }, { status: 404, body: { error: NO_EXISTE } }]),
]) {
  test(`no lo cambia: ${JSON.stringify(cuerpo)} ${JSON.stringify(opciones).slice(0, 60)} → ${respuesta.status}`, async (t) => {
    const { respuesta: recibida, tablas } = await editar(t, cuerpo, opciones);
    assert.deepEqual(recibida, respuesta);
    assert.deepEqual(tablas.project_links, ENLACES);
  });
}

for (const [cuerpo, guardado] of CAMPOS_EN_EL_LIMITE) {
  test(`acepta lo que está en el límite: ${JSON.stringify(guardado).slice(0, 50)}`, async (t) => {
    assert.deepEqual((await editar(t, cuerpo)).respuesta, { status: 200, body: { ...ENLACES[0], ...guardado, updated_at: AHORA } });
  });
}

for (const [cuerpo, motivo] of CAMPOS_NO_VALIDOS) {
  test(`rechaza con su motivo y sin cambiar nada: ${motivo} (${JSON.stringify(cuerpo).slice(0, 40)})`, async (t) => {
    const { respuesta, tablas } = await editar(t, cuerpo);
    assert.deepEqual([respuesta, tablas.project_links], [{ status: 400, body: { error: motivo } }, ENLACES]);
  });
}

test('el título de otro enlace del mismo proyecto, 409; aunque haya más enlaces', async (t) => {
  const { respuesta, tablas } = await editar(t, { title: 'wiki' }, { enlaces: CON_WIKI });
  assert.deepEqual([respuesta, tablas.project_links], [{ status: 409, body: { error: TITULO_REPETIDO } }, CON_WIKI]);
});

test('si la base no deja leer los títulos del proyecto, 503 con su motivo y sin cambiar nada', async (t) => {
  const { respuesta, tablas } = await editar(t, { title: 'Nuevo' }, { fallos: [['GET', 'project_links?project_id']] });
  assert.deepEqual([respuesta, tablas.project_links], [{ status: 503, body: { error: 'GET project_links?project_id: la base no deja' } }, ENLACES]);
});

test('un id de varias cifras vale', async (t) => {
  const { respuesta } = await editar(t, { title: 'Doce y medio' }, { id: 12, enlaces: CON_ID_LARGO });
  assert.deepEqual(respuesta, { status: 200, body: { ...CON_ID_LARGO[0], title: 'Doce y medio', updated_at: AHORA } });
});

test('lo que no es JSON, 400 con su motivo', async (t) => {
  assert.deepEqual((await editar(t, '{enlace')).respuesta, { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

test('un cuerpo nulo no cambia nada pero apunta cuándo', async (t) => {
  assert.deepEqual((await editar(t, 'null')).respuesta, { status: 200, body: { ...ENLACES[0], updated_at: AHORA } });
});
