import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaListarEnlaces } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { baseDeTablasFalsa, servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { ENLACES, VISIBLES } from '../../compartido/pruebas/constantes.js';

test('da los enlaces de los proyectos que ve quien llama, por título; los de otros proyectos, no', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) });
  const url = await servirConContexto(t, rutaListarEnlaces, { db, projects: VISIBLES });
  assert.deepEqual(await pedir(`${url}/`, 'GET'), { status: 200, body: [ENLACES[2], ENLACES[0]] });
});

test('solo con un proyecto visible, solo sus enlaces', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) });
  const url = await servirConContexto(t, rutaListarEnlaces, { db, projects: [VISIBLES[0]] });
  assert.deepEqual(await pedir(`${url}/`, 'GET'), { status: 200, body: [ENLACES[0]] });
});

test('sin proyectos visibles, ninguno, sin preguntar a la base', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) }, [['GET', 'project_links']]);
  const url = await servirConContexto(t, rutaListarEnlaces, { db, projects: [] });
  assert.deepEqual(await pedir(`${url}/`, 'GET'), { status: 200, body: [] });
});

test('si la base no deja leerlos, 500 con su motivo', async (t) => {
  const { db } = baseDeTablasFalsa(t, { project_links: structuredClone(ENLACES) }, [['GET', 'project_links']]);
  const url = await servirConContexto(t, rutaListarEnlaces, { db, projects: VISIBLES });
  assert.deepEqual(await pedir(`${url}/`, 'GET'), { status: 500, body: { error: 'GET project_links: la base no deja' } });
});
