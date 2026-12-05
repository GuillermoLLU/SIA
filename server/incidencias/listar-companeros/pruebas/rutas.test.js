import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaListarCompaneros } from '../rutas.js';

test('el equipo de Issues sin quien pregunta, con sus proyectos', async (t) => {
  const platform = plataformaFalsa({ platform_issue_teammates: [{ id: ANA.id, name: ANA.name, groups: ['SGA'] }, { id: LUIS.id, name: LUIS.name, groups: ['SGA'] }] });
  const url = await servirComo(t, rutaListarCompaneros(platform));
  assert.deepEqual(await pedir(url, 'GET'), { status: 200, body: { teammates: [{ id: LUIS.id, name: LUIS.name, groups: ['SGA'] }] } });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_issue_teammates', undefined]]);
});

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaListarCompaneros(plataformaFalsa({ platform_issue_teammates: () => Promise.reject(Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 })) })));
  assert.deepEqual(await pedir(url, 'GET'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});
