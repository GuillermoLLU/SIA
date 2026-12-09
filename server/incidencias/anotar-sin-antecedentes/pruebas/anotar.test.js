import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fotoEnMemoria, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { notaSinAntecedentes } from '../ayudantes.js';
import { anotarSinAntecedentes } from '../ayudantes-anotar.js';

const piezas = (issue = { ...ESTA, parent: 'INC1' }) => ({
  foto: fotoEnMemoria([issue]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: [], platform_add_issue_note: NOTA_NUEVA }),
  enRemedy: { anotar: async () => true },
});

test('la nota de sin antecedentes: dónde se buscó, por los filtros del método, y en qué periodo', () => {
  assert.deepEqual([notaSinAntecedentes(ESTA, 30, new Map([['100297', 'BR']])), notaSinAntecedentes({ ...ESTA, sisu: true }, 7, new Map()), notaSinAntecedentes(ESTA, 90, new Map())], [
    'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro BR (100297) en el último mes.',
    'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el módulo PACKING (SISU) en la última semana.',
    'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro 100297 en los últimos 3 meses.',
  ]);
});

test('sin antecedentes en el periodo buscado: la nota [ANTECEDENTES], en SIA y en Remedy; un periodo que no vale, el máximo', async () => {
  const p = piezas();
  assert.deepEqual(await anotarSinAntecedentes(p, QUIEN, 'INC5', { days: 7 }), { id: NOTA_NUEVA, remedy: true });
  await anotarSinAntecedentes(p, QUIEN, 'INC5', {});
  assert.deepEqual(p.platform.llamadas.filter(([, funcion]) => funcion === 'platform_add_issue_note').map(([jwt, , { p_body: texto, p_tag: etiqueta }]) => [jwt, texto, etiqueta]), [
    ['jwt-de-ana', 'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro BR (100297) en la última semana.', 'ANTECEDENTES'],
    ['jwt-de-ana', 'Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema en el centro BR (100297) en los últimos 3 meses.', 'ANTECEDENTES'],
  ]);
});

test('antes, la recurrencia; y solo en una issue mía', async () => {
  await assert.rejects(anotarSinAntecedentes(piezas(ESTA), QUIEN, 'INC5', {}), { status: 409, message: 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».' });
  await assert.rejects(anotarSinAntecedentes(piezas({ ...ESTA, id: 'INC1', parent: 'INC2' }), QUIEN, 'INC1', {}), { status: 403, message: 'Solo puedes anotar los antecedentes de tus incidencias.' });
});
