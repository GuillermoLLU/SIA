import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, lecturaFalsa, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { notaDeLosDelGrupo } from '../ayudantes.js';
import { registrarAntecedentes } from '../ayudantes-registrar.js';

const RECURRENCIA = [{ tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-12-03T10:00:00Z', edited_at: null }];
const HECHAS = [{ ...DE_RELACIONES, id: 'INC1', status: 'RESOLVED', resolved: '2026-11-20 10:00' }, { ...DE_RELACIONES, id: 'INC2', status: 'CLOSED', resolved: '2026-12-01 10:00' }];
const piezas = ({ notas = RECURRENCIA, lectura = lecturaFalsa({ relaciones: { INC5: { parent: 'INC1' }, INC1: { children: ['INC5', 'INC2'] } }, incidencias: HECHAS }) } = {}) => ({
  foto: fotoEnMemoria([ESTA]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: notas, platform_add_issue_note: NOTA_NUEVA }),
  lectura,
  enRemedy: { anotar: async () => true },
});

test('la nota de los antecedentes del grupo, con cada una resuelta o cerrada y cuándo', () => {
  assert.equal(notaDeLosDelGrupo('INC1', HECHAS), 'Antecedentes del grupo de INC1: INC1 (resuelta el 20/11/2026), INC2 (cerrada el 01/12/2026).');
});

test('registrar los del grupo: la nota [ANTECEDENTES] con ellos, en SIA y en Remedy', async () => {
  const p = piezas();
  assert.deepEqual(await registrarAntecedentes(p, QUIEN, 'INC5'), { id: NOTA_NUEVA, remedy: true });
  assert.deepEqual(p.platform.llamadas.at(-1), ['jwt-de-ana', 'platform_add_issue_note', { p_issue: 'INC5', p_body: notaDeLosDelGrupo('INC1', HECHAS), p_visibility: 'internal', p_tag: 'ANTECEDENTES' }]);
});

test('antes, la recurrencia; y su grupo tiene que tener resueltas o cerradas', async () => {
  await assert.rejects(registrarAntecedentes(piezas({ notas: [] }), QUIEN, 'INC5'), { status: 409, message: 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».' });
  await assert.rejects(registrarAntecedentes(piezas({ lectura: lecturaFalsa() }), QUIEN, 'INC5'), { status: 409, message: 'Su grupo no tiene incidencias resueltas ni cerradas: búscalos.' });
  await assert.rejects(registrarAntecedentes(piezas(), QUIEN, 'INC1'), { status: 404 });
});
