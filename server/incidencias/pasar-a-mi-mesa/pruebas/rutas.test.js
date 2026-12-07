import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { enRemedyFalso, fotoCon, issue, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { rutaPasarAMiMesa } from '../rutas.js';

const sinRemedy = (foto, platform) => ({ foto, platform, enRemedy: enRemedyFalso(foto, null).enRemedy });

test('la pasa a mi mesa en la base, con su origen', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaPasarAMiMesa(sinRemedy(fotoCon(t, [issue('INC1', { sisu: true })]), platform)));
  assert.deepEqual([await pedir(`${url}/INC1/take`, 'POST'), await pedir(`${url}/INC9/take`, 'POST'), platform.llamadas], [{ status: 200, body: { ok: true } }, { status: 200, body: { ok: true } }, [['jwt-de-ana', 'platform_take_issue', { p_issue: 'INC1', p_origin: 'SISU' }], ['jwt-de-ana', 'platform_take_issue', { p_issue: 'INC9' }]]]);
});

test('una que no es una issue no existe', async (t) => {
  const platform = plataformaFalsa();
  const url = await servirComo(t, rutaPasarAMiMesa(sinRemedy(fotoCon(t, []), platform)));
  assert.deepEqual([await pedir(`${url}/1/take`, 'POST'), platform.llamadas], [{ status: 404, body: { error: 'No existe.' } }, []]);
});

test('si la base no la deja, dice por qué', async (t) => {
  const url = await servirComo(t, rutaPasarAMiMesa(sinRemedy(fotoCon(t, []), plataformaFalsa({ platform_take_issue: () => Promise.reject(Object.assign(new Error('No conoces SISU.'), { status: 403 })) }))));
  assert.deepEqual(await pedir(`${url}/INC1/take`, 'POST'), { status: 403, body: { error: 'No conoces SISU.' } });
});

test('con Remedy, también pasa a su nombre; si Remedy no lo acepta, sigue siendo suya en SIA y se dice', async (t) => {
  const foto = fotoCon(t, [issue('INC1', { assignee: 'Luis Pérez' })]);
  const { remedy, enRemedy } = enRemedyFalso(foto);
  const bien = await servirComo(t, rutaPasarAMiMesa({ foto, platform: plataformaFalsa(), enRemedy }));
  const mal = await servirComo(t, rutaPasarAMiMesa({ foto, platform: plataformaFalsa(), enRemedy: enRemedyFalso(foto, 'http://remedy · ana', { updateIncident: new Error('No responde.') }).enRemedy }));
  assert.deepEqual([await pedir(`${bien}/INC1/take`, 'POST'), remedy.escritas], [{ status: 200, body: { ok: true } }, [['updateIncident', 'INC1', { Assignee: 'Ana López' }]]]);
  assert.deepEqual(await pedir(`${mal}/INC1/take`, 'POST'), { status: 503, body: { error: 'INC1 ya es tuya en SIA, pero Remedy no la ha cambiado: No responde.' } });
});
