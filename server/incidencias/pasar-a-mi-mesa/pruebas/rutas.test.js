import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaPasarAMiMesa } from '../rutas.js';

test('la pasa a mi mesa en la base, con su origen', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaPasarAMiMesa({ foto: fotoCon(t, [issue('INC1', { sisu: true })]), platform }));
  assert.deepEqual([await pedir(`${url}/INC1/take`, 'POST'), await pedir(`${url}/INC9/take`, 'POST'), platform.llamadas], [{ status: 200, body: { ok: true } }, { status: 200, body: { ok: true } }, [['jwt-de-ana', 'platform_take_issue', { p_issue: 'INC1', p_origin: 'SISU' }], ['jwt-de-ana', 'platform_take_issue', { p_issue: 'INC9' }]]]);
});

test('una que no es una issue no existe', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaPasarAMiMesa({ foto: fotoCon(t, []), platform }));
  assert.deepEqual([await pedir(`${url}/1/take`, 'POST'), platform.llamadas], [{ status: 404, body: { error: 'No existe.' } }, []]);
});

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaPasarAMiMesa({ foto: fotoCon(t, []), platform: plataformaFalsa({ platform_take_issue: () => Promise.reject(Object.assign(new Error('No conoces SISU.'), { status: 403 })) }) }));
  assert.deepEqual(await pedir(`${url}/INC1/take`, 'POST'), { status: 403, body: { error: 'No conoces SISU.' } });
});
