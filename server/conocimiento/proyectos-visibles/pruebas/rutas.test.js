import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { rutaProyectosVisibles } from '../rutas.js';
import { BASE } from './constantes.js';

test('da los proyectos que ve la base en uso de quien llama', async (t) => {
  const pedidas = [];
  const url = await servirConContexto(t, rutaProyectosVisibles(async (base) => { pedidas.push(base); return [{ id: 1, name: 'SGA' }]; }), { base: BASE });
  assert.deepEqual([await pedir(`${url}/projects`, 'GET'), pedidas], [{ status: 200, body: [{ id: 1, name: 'SGA' }] }, [BASE]]);
});

test('si la base no responde, 503 con su motivo', async (t) => {
  const url = await servirConContexto(t, rutaProyectosVisibles(async () => { throw Object.assign(new Error('no responde'), { status: 503 }); }), { base: BASE });
  assert.equal((await pedir(`${url}/projects`, 'GET')).status, 503);
});
