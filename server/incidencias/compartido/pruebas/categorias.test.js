import { test } from 'node:test';
import assert from 'node:assert/strict';
import { categoriasPara, comprobarCategoria } from '../categorias.js';
import { issue } from './ayudantes.js';

const nombres = (lista) => lista.map(({ id }) => id);

test('a una petición, solo las categorías de petición, cada una con su nombre de Remedy', () => {
  const categorias = categoriasPara(issue('INC1', { service: 'USER_SERVICE_REQUEST' }));
  assert.deepEqual(nombres(categorias), ['CANCEL Y CIERRES', 'CONSULTA GENERICA', 'MAESTROS', 'OTRAS SOLICITUDES', 'POS. ALMACENAMIENTO', 'SOPORTE FUNCIONAL', 'TAREA PROGRAMADA', 'USUARIOS']);
  assert.ok(categorias.every(({ id, label }) => id === label));
});

for (const service of ['USER_SERVICE_RESTORATION', 'INFRASTRUCTURE_EVENT', 'INFRASTRUCTURE_RESTORATION', '', undefined, 'user_service_request']) {
  test(`a un ticket de tipo ${JSON.stringify(service)}, las de incidencia, sin TECAD`, () => {
    const categorias = nombres(categoriasPara(issue('INC1', { service })));
    assert.deepEqual([categorias.length, categorias[0], categorias.at(-1), categorias.includes('NO ANALIZADA'), categorias.includes('CONSULTA GENERICA'), categorias.includes('TECAD'), categorias.includes('USUARIOS')], [24, 'ALMACENAMIENTO', 'TEC', true, true, false, false]);
  });
}

test('una categoría de la lista de su ticket, o ninguna, vale', () => {
  assert.equal(comprobarCategoria(issue('INC1', { service: 'USER_SERVICE_REQUEST' }), 'USUARIOS'), undefined);
  assert.equal(comprobarCategoria(issue('INC1'), 'BBDD'), undefined);
  assert.equal(comprobarCategoria(issue('INC1'), ''), undefined);
});

for (const [service, categoria] of [['USER_SERVICE_REQUEST', 'BBDD'], ['USER_SERVICE_RESTORATION', 'USUARIOS'], ['USER_SERVICE_RESTORATION', 'TECAD'], ['USER_SERVICE_RESTORATION', 'bbdd'], ['USER_SERVICE_RESTORATION', ' BBDD']]) {
  test(`${categoria} en un ticket ${service} no vale`, () => assert.throws(() => comprobarCategoria(issue('INC1', { service }), categoria), { status: 400, message: 'Esa categoría no está en la lista de este ticket.' }));
}
