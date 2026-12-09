import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, lecturaFalsa, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { anotarSinRecurrencia } from '../ayudantes.js';

const NOTA = 'Sin recurrencia: no hay otras incidencias abiertas del mismo problema en el centro BR (100297).';
const piezas = ({ issues = [ESTA, { ...DE_RELACIONES, id: 'INC1', text: 'INC1' }], lectura = lecturaFalsa() } = {}) => {
  const anotadas = [];
  return {
    anotadas,
    foto: fotoEnMemoria(issues),
    platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: [], platform_add_issue_note: NOTA_NUEVA }),
    lectura,
    enRemedy: { anotar: async (id, valores) => anotadas.push([id, valores]) > 0 },
  };
};

test('sin recurrencia: la nota [RECURRENCIA] por los filtros del método, en SIA y en Remedy, y después los antecedentes', async () => {
  const p = piezas();
  assert.deepEqual(await anotarSinRecurrencia(p, QUIEN, 'INC5'), { id: NOTA_NUEVA, remedy: true, next: 'search' });
  assert.deepEqual(p.platform.llamadas.at(-1), ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC5', p_body: NOTA, p_visibility: 'internal', p_tag: 'RECURRENCIA' }]);
  assert.deepEqual(p.anotadas, [['INC5', { 'Detailed Description': `[RECURRENCIA] ${NOTA}`, 'View Access': 'Internal' }]]);
});

test('si su grupo ya tiene antecedentes, toca registrarlos', async () => {
  const lectura = lecturaFalsa({ relaciones: { INC5: { parent: 'INC1' }, INC1: { children: ['INC5'] } }, incidencias: [{ ...DE_RELACIONES, id: 'INC1', status: 'RESOLVED' }] });
  assert.equal((await anotarSinRecurrencia(piezas({ lectura }), QUIEN, 'INC5')).next, 'register');
});

test('una relacionada ya tiene su recurrencia, la de su grupo: no se anota', async () => {
  for (const relacion of [{ parent: 'INC1' }, { children: ['INC1'] }]) {
    const p = piezas({ issues: [{ ...ESTA, ...relacion }] });
    await assert.rejects(anotarSinRecurrencia(p, QUIEN, 'INC5'), { status: 409, message: 'Ya está relacionada: su recurrencia es la de su grupo.' });
    assert.equal(p.platform.llamadas.some(([, funcion]) => funcion === 'platform_add_issue_note'), false);
  }
});

test('solo en una issue mía', async () => {
  await assert.rejects(anotarSinRecurrencia(piezas(), QUIEN, 'INC1'), { status: 403, message: 'Solo puedes anotar la recurrencia de tus incidencias.' });
});
