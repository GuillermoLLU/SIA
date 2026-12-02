import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { rutaGuardarBorrador } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { carpetaTemporal, ponerBorrador, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ABRE_TODO, BORRADOR, ID_MAL, IDS_DE_SKILL_EN_EL_LIMITE, IDS_DE_SKILL_NO_VALIDOS, NO_LABORATORIO, SOLO_LAB, SOLO_LECTURA } from '../../compartido/pruebas/constantes.js';
import { discoQueNoRenombra, discoQueSeLlena, enDisco } from './ayudantes.js';
import { CUERPOS_SIN_FICHEROS, EN_EL_LIMITE, FICHERO_MAL, FICHEROS_MAL, FUERA_DEL_LIMITE, PARECIDAS, RESTO_DE_UN_CORTE, RUTA_MAL, RUTAS_QUE_NO_VALEN, RUTAS_QUE_VALEN, SIN_FICHEROS } from './constantes.js';

test('guarda el borrador con sus ficheros en sus carpetas, y lo que tenía antes se va', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', [{ path: 'viejo/fichero.md', content: 'viejo' }]);
  const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: SOLO_LAB });
  assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: BORRADOR }), { status: 200, body: { ok: true } });
  assert.deepEqual(enDisco(path.join(carpeta, 'faq')), BORRADOR);
});

for (const ruta of RUTAS_QUE_VALEN) {
  test(`una ruta que vale se guarda tal cual: ${ruta}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: [{ path: ruta, content: 'x' }] }), { status: 200, body: { ok: true } });
    assert.deepEqual(enDisco(path.join(carpeta, 'faq')), [{ path: ruta, content: 'x' }]);
  });
}

test('rutas que se parecen sin ser la misma ni una carpeta de otra se guardan todas', async (t) => {
  const carpeta = carpetaTemporal(t);
  const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: PARECIDAS }), { status: 200, body: { ok: true } });
  assert.deepEqual(enDisco(path.join(carpeta, 'faq')), PARECIDAS);
});

test('lo que dejó un guardado cortado por un cierre no entra en el siguiente', async (t) => {
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, '.faq', RESTO_DE_UN_CORTE);
  const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
  await pedir(`${url}/faq`, 'PUT', { files: BORRADOR });
  assert.deepEqual([enDisco(path.join(carpeta, 'faq')), fs.readdirSync(carpeta)], [BORRADOR, ['faq']]);
});

test('si el disco falla a mitad, el borrador de antes se queda como estaba y no queda nada a medias', async (t) => {
  t.mock.method(console, 'error', () => {});
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, 'faq', RESTO_DE_UN_CORTE);
  discoQueSeLlena(t);
  const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: BORRADOR }), { status: 500, body: { error: 'Error interno.' } });
  assert.deepEqual([enDisco(path.join(carpeta, 'faq')), fs.readdirSync(carpeta)], [RESTO_DE_UN_CORTE, ['faq']]);
});

for (const nombre of ['faq', '.faq']) {
  test(`si el disco no deja renombrar ${nombre}, el borrador de antes se queda como estaba y no queda nada más`, async (t) => {
    t.mock.method(console, 'error', () => {});
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', RESTO_DE_UN_CORTE);
    discoQueNoRenombra(t, nombre);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: BORRADOR }), { status: 500, body: { error: 'Error interno.' } });
    assert.deepEqual([enDisco(path.join(carpeta, 'faq')), fs.readdirSync(carpeta)], [RESTO_DE_UN_CORTE, ['faq']]);
  });
}

test('si el disco no deja renombrar uno que aún no existía, no queda nada y el registro dice ese motivo', async (t) => {
  const registro = t.mock.method(console, 'error', () => {});
  const carpeta = carpetaTemporal(t);
  discoQueNoRenombra(t, '.faq');
  const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
  assert.equal((await pedir(`${url}/faq`, 'PUT', { files: BORRADOR })).status, 500);
  assert.deepEqual(fs.readdirSync(carpeta), []);
  assert.match(registro.mock.calls[0].arguments[0], /EPERM/);
});

test('si un cierre dejó apartado el de antes y el siguiente guardado falla, vuelve a su sitio', async (t) => {
  t.mock.method(console, 'error', () => {});
  const carpeta = carpetaTemporal(t);
  ponerBorrador(carpeta, '.faq.anterior', RESTO_DE_UN_CORTE);
  discoQueNoRenombra(t, '.faq');
  const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
  assert.equal((await pedir(`${url}/faq`, 'PUT', { files: BORRADOR })).status, 500);
  assert.deepEqual([enDisco(path.join(carpeta, 'faq')), fs.readdirSync(carpeta)], [RESTO_DE_UN_CORTE, ['faq']]);
});

for (const habia of [[], BORRADOR.slice(0, 1)]) {
  test(`si un cierre dejó apartado el de antes, el siguiente guardado lo quita: con ${habia.length} ficheros guardados`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', habia);
    ponerBorrador(carpeta, '.faq.anterior', RESTO_DE_UN_CORTE);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: BORRADOR }), { status: 200, body: { ok: true } });
    assert.deepEqual([enDisco(path.join(carpeta, 'faq')), fs.readdirSync(carpeta)], [BORRADOR, ['faq']]);
  });
}

for (const [i, ficheros] of EN_EL_LIMITE.entries()) {
  test(`en el límite se guarda: ${i}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: ficheros }), { status: 200, body: { ok: true } });
    assert.equal(enDisco(path.join(carpeta, 'faq')).length, ficheros.length);
  });
}

for (const [cuerpo, motivo] of [
  ...FUERA_DEL_LIMITE.map(([ficheros, error]) => [{ files: ficheros }, error]),
  ...RUTAS_QUE_NO_VALEN.map((ruta) => [{ files: [{ path: ruta, content: 'x' }] }, RUTA_MAL]),
  ...CUERPOS_SIN_FICHEROS.map((otro) => [otro, SIN_FICHEROS]),
  ...FICHEROS_MAL.map((ficheros) => [{ files: ficheros }, FICHERO_MAL]),
]) {
  test(`no guarda nada y dice por qué: ${JSON.stringify(cuerpo).slice(0, 80)} → ${motivo}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    ponerBorrador(carpeta, 'faq', BORRADOR);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/faq`, 'PUT', cuerpo), { status: 400, body: { error: motivo } });
    assert.deepEqual([enDisco(path.join(carpeta, 'faq')), fs.readdirSync(carpeta)], [BORRADOR, ['faq']]);
  });
}

test('lo que no es JSON, 400 con su motivo', async (t) => {
  const url = await servirConContexto(t, rutaGuardarBorrador(carpetaTemporal(t)), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'PUT', 'no es json'), { status: 400, body: { error: 'Lo enviado no es JSON válido.' } });
});

for (const id of IDS_DE_SKILL_EN_EL_LIMITE) {
  test(`un id en el límite vale: ${id}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/${id}`, 'PUT', { files: BORRADOR }), { status: 200, body: { ok: true } });
    assert.deepEqual(enDisco(path.join(carpeta, decodeURIComponent(id))), BORRADOR);
  });
}

for (const id of IDS_DE_SKILL_NO_VALIDOS) {
  test(`un id que no vale, 400 y nada guardado: ${id}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms: ABRE_TODO });
    assert.deepEqual(await pedir(`${url}/${id}`, 'PUT', { files: BORRADOR }), { status: 400, body: { error: ID_MAL } });
    assert.deepEqual(fs.readdirSync(carpeta), []);
  });
}

for (const perms of [SOLO_LECTURA, null]) {
  test(`sin el Laboratorio en la clave de poder, 403 y nada guardado: ${JSON.stringify(perms)}`, async (t) => {
    const carpeta = carpetaTemporal(t);
    const url = await servirConContexto(t, rutaGuardarBorrador(carpeta), { perms });
    assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: BORRADOR }), { status: 403, body: { error: NO_LABORATORIO } });
    assert.deepEqual(fs.readdirSync(carpeta), []);
  });
}

test('si no se puede escribir, un error interno sin detalles', async (t) => {
  t.mock.method(console, 'error', () => {});
  const fichero = path.join(carpetaTemporal(t), 'no-es-carpeta');
  fs.writeFileSync(fichero, 'x');
  const url = await servirConContexto(t, rutaGuardarBorrador(fichero), { perms: ABRE_TODO });
  assert.deepEqual(await pedir(`${url}/faq`, 'PUT', { files: BORRADOR }), { status: 500, body: { error: 'Error interno.' } });
});
