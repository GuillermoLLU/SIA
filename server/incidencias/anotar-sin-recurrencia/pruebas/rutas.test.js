import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaAnotarSinRecurrencia } from '../rutas.js';

test('deja la nota interna de recurrencia de que no se ha encontrado y da su id', async (t) => {
  const platform = plataformaFalsa({ platform_add_issue_note: 9 });
  const url = await servirComo(t, rutaAnotarSinRecurrencia(platform));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/none`, 'POST', {}), { status: 200, body: { id: 9 } });
  assert.deepEqual(platform.llamadas, [['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC1', p_body: 'No se ha encontrado recurrencia en Remedy.', p_visibility: 'internal', p_tag: 'RECURRENCIA' }]]);
});

test('una que no es una issue no llega a la base', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaAnotarSinRecurrencia(platform));
  assert.deepEqual([await pedir(`${url}/abc/recurrence/none`, 'POST', {}), platform.llamadas], [{ status: 404, body: { error: 'No existe.' } }, []]);
});

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaAnotarSinRecurrencia(plataformaFalsa({ platform_add_issue_note: () => Promise.reject(Object.assign(new Error('Sin la vista Issues.'), { status: 403 })) })));
  assert.deepEqual(await pedir(`${url}/INC1/recurrence/none`, 'POST', {}), { status: 403, body: { error: 'Sin la vista Issues.' } });
});
