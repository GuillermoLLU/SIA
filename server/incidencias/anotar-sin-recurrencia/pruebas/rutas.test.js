import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, lecturaFalsa, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaAnotarSinRecurrencia } from '../rutas.js';

const piezas = (t) => ({
  foto: fotoCon(t, [ESTA]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: [], platform_add_issue_note: NOTA_NUEVA }),
  lectura: lecturaFalsa(),
  enRemedy: { anotar: async () => false },
});

test('deja la nota de sin recurrencia y dice lo que toca después', async (t) => {
  const url = await servirComo(t, rutaAnotarSinRecurrencia(piezas(t)));
  assert.deepEqual(await pedir(`${url}/INC5/recurrence/none`, 'POST', {}), { status: 200, body: { id: NOTA_NUEVA, remedy: false, next: 'search' } });
});

test('una que no es una issue no existe; una que no está en la foto, tampoco', async (t) => {
  const url = await servirComo(t, rutaAnotarSinRecurrencia(piezas(t)));
  assert.deepEqual([await pedir(`${url}/x/recurrence/none`, 'POST', {}), await pedir(`${url}/INC9/recurrence/none`, 'POST', {})], [
    { status: 404, body: { error: 'No existe.' } }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } },
  ]);
});
