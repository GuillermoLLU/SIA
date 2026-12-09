import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaAnotarSinAntecedentes } from '../rutas.js';

const piezas = (t) => ({
  foto: fotoCon(t, [{ ...ESTA, children: ['INC1'] }]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: [], platform_add_issue_note: NOTA_NUEVA }),
  enRemedy: { anotar: async () => false },
});

test('deja la nota de sin antecedentes; sin cuerpo, del máximo; una que no es una issue no existe', async (t) => {
  const p = piezas(t);
  const url = await servirComo(t, rutaAnotarSinAntecedentes(p));
  assert.deepEqual([await pedir(`${url}/INC5/background/none`, 'POST', { days: 30 }), await pedir(`${url}/INC5/background/none`, 'POST', null), await pedir(`${url}/x/background/none`, 'POST', {})], [
    { status: 200, body: { id: NOTA_NUEVA, remedy: false } }, { status: 200, body: { id: NOTA_NUEVA, remedy: false } }, { status: 404, body: { error: 'No existe.' } },
  ]);
  assert.match(p.platform.llamadas.at(-1)[2].p_body, /en los últimos 3 meses\.$/);
});

test('antes, la recurrencia', async (t) => {
  const url = await servirComo(t, rutaAnotarSinAntecedentes({ ...piezas(t), foto: fotoCon(t, [ESTA]) }));
  assert.deepEqual(await pedir(`${url}/INC5/background/none`, 'POST', {}), { status: 409, body: { error: 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».' } });
});
