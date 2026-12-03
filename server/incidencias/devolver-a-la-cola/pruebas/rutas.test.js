import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaDevolverALaCola } from '../rutas.js';

test('la devuelve a la cola en la base, con la sesión de quien la devuelve', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaDevolverALaCola(platform));
  assert.deepEqual([await pedir(`${url}/INC1/release`, 'POST'), platform.llamadas], [{ status: 200, body: { ok: true } }, [['jwt-de-ana', 'platform_release_issue', { p_issue: 'INC1' }]]]);
});

test('una que no es una issue no existe', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaDevolverALaCola(platform));
  assert.deepEqual([await pedir(`${url}/INC1x/release`, 'POST'), platform.llamadas], [{ status: 404, body: { error: 'No existe.' } }, []]);
});

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaDevolverALaCola(plataformaFalsa({ platform_release_issue: () => Promise.reject(Object.assign(new Error('Esa issue no es tuya.'), { status: 403 })) })));
  assert.deepEqual(await pedir(`${url}/INC1/release`, 'POST'), { status: 403, body: { error: 'Esa issue no es tuya.' } });
});
