import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaListarReglasDePriorizacion } from '../rutas.js';

test('el catálogo de criterios y las reglas con los suyos', async (t) => {
  const platform = plataformaFalsa({ platform_list_rules: [{ id: 'r-basica', name: 'Regla básica', criteria: ['recent'], builtin: true }] });
  const { status, body } = await pedir(await servirComo(t, rutaListarReglasDePriorizacion(platform)), 'GET');
  assert.deepEqual([status, body.criteria.length, body.criteria[0], body.rules], [200, 11, { id: 'recent', label: 'Mes en curso o anterior, antes que lo atrasado' }, [{ id: 'r-basica', label: 'Regla básica', criteria: ['recent'], builtin: true }]]);
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_list_rules', undefined]]);
});

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaListarReglasDePriorizacion(plataformaFalsa({ platform_list_rules: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) })));
  assert.deepEqual(await pedir(url, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
