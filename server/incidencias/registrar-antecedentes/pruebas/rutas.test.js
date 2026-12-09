import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, lecturaFalsa, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaRegistrarAntecedentes } from '../rutas.js';

const piezas = (t) => ({
  foto: fotoCon(t, [{ ...ESTA, parent: 'INC1' }]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: [], platform_add_issue_note: NOTA_NUEVA }),
  lectura: lecturaFalsa({ relaciones: { INC5: { parent: 'INC1' }, INC1: { children: ['INC5'] } }, incidencias: [{ ...DE_RELACIONES, id: 'INC1', status: 'RESOLVED' }] }),
  enRemedy: { anotar: async () => false },
});

test('registra los antecedentes de su grupo; una que no es una issue no existe', async (t) => {
  const url = await servirComo(t, rutaRegistrarAntecedentes(piezas(t)));
  assert.deepEqual([await pedir(`${url}/INC5/background/register`, 'POST', {}), await pedir(`${url}/x/background/register`, 'POST', {})], [
    { status: 200, body: { id: NOTA_NUEVA, remedy: false } }, { status: 404, body: { error: 'No existe.' } },
  ]);
});

test('una que no está en la foto, no existe', async (t) => {
  const url = await servirComo(t, rutaRegistrarAntecedentes(piezas(t)));
  assert.deepEqual(await pedir(`${url}/INC9/background/register`, 'POST', {}), { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } });
});
