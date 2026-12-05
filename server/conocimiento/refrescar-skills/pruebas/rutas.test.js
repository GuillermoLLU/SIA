import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaRefrescarSkills } from '../rutas.js';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirConContexto } from '../../compartido/pruebas/ayudantes.js';
import { BASE_DE_QUIEN_LLAMA } from '../../compartido/pruebas/constantes.js';

test('sincroniza la base de quien llama y después da las skills de su paleta', async (t) => {
  const pasos = [];
  const sincronizar = async (base) => { pasos.push(['sincronizar', base]); };
  const catalogo = (base) => { pasos.push(['catálogo', base]); return [{ id: 'faq' }]; };
  const url = await servirConContexto(t, rutaRefrescarSkills(sincronizar, catalogo), { base: BASE_DE_QUIEN_LLAMA });
  assert.deepEqual(await pedir(`${url}/skills/refresh`, 'POST'), { status: 200, body: { ok: true, skills: [{ id: 'faq' }] } });
  assert.deepEqual(pasos, [['sincronizar', BASE_DE_QUIEN_LLAMA], ['catálogo', BASE_DE_QUIEN_LLAMA]]);
});
