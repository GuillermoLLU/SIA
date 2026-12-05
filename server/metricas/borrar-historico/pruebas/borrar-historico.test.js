import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NOMBRE_DE_LA_COPIA } from '../../compartido/constantes-copia.js';
import { borrarHistorico } from '../borrar-historico.js';
import { conUna } from './ayudantes.js';

test('borrar el histórico: la base, sus tickets de Jira y su copia quedan vacíos', async (t) => {
  const d = await conUna(t);
  assert.deepEqual(await borrarHistorico(d), { cleared: true });
  assert.deepEqual([d.repositorio.cuantas(), d.repositorio.ticketsDeJira().size, await d.copia.leer()], [0, 0, null]);
  assert.equal(fs.existsSync(path.join(d.carpeta, NOMBRE_DE_LA_COPIA)), false);
});

test('el avance: cuántas de cuántas se van borrando; al acabar, nada', async (t) => {
  const d = await conUna(t);
  const enMarcha = borrarHistorico(d);
  assert.deepEqual(d.carga.avance(), { phase: 'clear', done: 1, total: 1 });
  await enMarcha;
  assert.equal(d.carga.avance(), null);
});

test('con una carga en marcha: 409 y no borra nada', async (t) => {
  const d = await conUna(t);
  d.carga.ocupar('otra');
  await assert.rejects(borrarHistorico(d), (e) => e.status === 409 && e.message === 'Hay una carga en marcha: espera a que termine.');
  assert.equal(d.repositorio.cuantas(), 1);
});
