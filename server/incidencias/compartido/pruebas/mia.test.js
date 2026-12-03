import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issueEscalable } from '../escalable.js';
import { issueResoluble } from '../resoluble.js';
import { desenlace, fotoFija, plataformaFalsa } from './ayudantes.js';
import { ANA, QUIEN } from './constantes.js';

for (const [id, estado, resoluble, escalable] of [['INC11', 'ASSIGNED', true, true], ['INC12', 'IN_PROGRESS', true, true], ['INC13', 'PENDING', true, false], ['INC14', 'RESOLVED', false, true], ['INC15', 'CLOSED', false, false], ['INC16', 'CANCELLED', false, false]]) {
  test(`una issue mía en ${estado} ${resoluble ? 'se' : 'no se'} resuelve y ${escalable ? 'se' : 'no se'} escala`, async () => {
    const piezas = { foto: fotoFija(), platform: plataformaFalsa({ platform_issue_claims: [] }) };
    assert.deepEqual([await desenlace(issueResoluble(piezas, QUIEN, id)), await desenlace(issueEscalable(piezas, QUIEN, id))], [
      resoluble ? id : [409, 'Esta incidencia ya está resuelta o cerrada.'],
      escalable ? id : [409, 'Esta issue ya espera a un tercero o está cerrada.'],
    ]);
    assert.deepEqual(piezas.platform.llamadas, [['jwt-de-ana', 'platform_issue_claims', undefined], ['jwt-de-ana', 'platform_issue_claims', undefined]]);
  });
}

test('es mía si la he cogido en SIA', async () => assert.equal((await issueResoluble({ foto: fotoFija(), platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: ANA.id }] }) }, QUIEN, 'INC1')).id, 'INC1'));

test('la de otra persona no se resuelve ni se escala', async () => {
  const piezas = { foto: fotoFija(), platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC1', user_id: 'otra' }] }) };
  await assert.rejects(issueResoluble(piezas, QUIEN, 'INC1'), { status: 403, message: 'Solo puedes resolver tus incidencias.' });
  await assert.rejects(issueEscalable(piezas, QUIEN, 'INC1'), { status: 403, message: 'Solo puedes escalar tus incidencias.' });
});

test('una que no está en la foto no se busca en la base', async () => {
  const piezas = { foto: fotoFija(), platform: plataformaFalsa() };
  await assert.rejects(issueResoluble(piezas, QUIEN, 'INC9'), { status: 404, message: 'Esa incidencia ya no está en la foto.' });
  assert.deepEqual(piezas.platform.llamadas, []);
});
