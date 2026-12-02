import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { rutaListarProyectosVisibles } from '../rutas.js';
import { BASE } from './constantes.js';

test('da los proyectos que ve la base en uso de quien llama', async (t) => {
  const pedidas = [];
  const url = await servirConContexto(t, rutaListarProyectosVisibles(async (base) => { pedidas.push(base); return [{ id: 1, name: 'SGA' }]; }), { base: BASE });
  assert.deepEqual([await pedir(`${url}/projects`, 'GET'), pedidas], [{ status: 200, body: [{ id: 1, name: 'SGA' }] }, [BASE]]);
});
