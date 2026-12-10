import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ANA, LUIS } from '../../compartido/pruebas/constantes.js';
import { rutaListarEquipoDeIssues } from '../rutas.js';

test('el equipo de Issues, también quien pregunta, con sus proyectos', async (t) => {
  const equipo = [{ id: ANA.id, name: ANA.name, groups: ['SGA'] }, { id: LUIS.id, name: LUIS.name, groups: [] }];
  const platform = plataformaFalsa({ platform_issue_teammates: equipo });
  assert.deepEqual([await pedir(await servirComo(t, rutaListarEquipoDeIssues(platform)), 'GET'), platform.llamadas], [{ status: 200, body: { people: equipo } }, [['jwt-de-ana', 'platform_issue_teammates', undefined]]]);
});

test('si la base no responde, lo dice', async (t) => {
  const url = await servirComo(t, rutaListarEquipoDeIssues(plataformaFalsa({ platform_issue_teammates: () => Promise.reject(Object.assign(new Error('Sin conexión.'), { status: 503 })) })));
  assert.deepEqual(await pedir(url, 'GET'), { status: 503, body: { error: 'Sin conexión.' } });
});
