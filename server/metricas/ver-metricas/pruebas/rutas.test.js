import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { crearCopia } from '../../compartido/copia.js';
import { crearRepositorio } from '../../compartido/repositorio.js';
import { abrirMetricas, servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { INCIDENCIA } from '../../compartido/pruebas/constantes.js';
import { rutaVerMetricas } from '../rutas.js';

test('sin nada guardado: data null', async (t) => {
  const { copia } = abrirMetricas(t);
  assert.deepEqual(await pedir(await servirRuta(t, rutaVerMetricas(copia)), 'GET'), { status: 200, body: { data: null } });
});

test('con incidencias guardadas: las métricas calculadas', async (t) => {
  const { copia, repositorio } = abrirMetricas(t);
  const transaccion = repositorio.empezar();
  transaccion.guardar(INCIDENCIA);
  transaccion.confirmar();
  const { status, body } = await pedir(await servirRuta(t, rutaVerMetricas(copia)), 'GET');
  assert.deepEqual([status, body.data.cols.id, body.data.meta.file], [200, [7], 'repositorio local']);
});

test('un fallo inesperado al leerlas: 500 sin detalles', async (t) => {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), 'sia-metricas-'));
  t.after(() => fs.rmSync(carpeta, { recursive: true }));
  const repositorio = crearRepositorio({ DatabaseSync, fichero: path.join(carpeta, 'incidencias.sqlite'), fs, ahora: () => new Date() });
  repositorio.cerrar();
  const copia = crearCopia({ repositorio, carpeta, fs, ahora: () => new Date(), registrar: () => {} });
  const errores = t.mock.method(console, 'error', () => {});
  assert.deepEqual(await pedir(await servirRuta(t, rutaVerMetricas(copia)), 'GET'), { status: 500, body: { error: 'Error interno.' } });
  assert.equal(errores.mock.callCount(), 1);
});
