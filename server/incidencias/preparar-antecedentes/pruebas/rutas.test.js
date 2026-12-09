import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, lecturaFalsa, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaPrepararAntecedentes } from '../rutas.js';

const RECURRENCIA = [{ tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-12-03T10:00:00Z', edited_at: null }];
const piezas = (t, notas = RECURRENCIA) => ({
  foto: fotoCon(t, [ESTA]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: notas }),
  lectura: lecturaFalsa({ resueltas: [{ ...DE_RELACIONES, id: 'INC1', text: 'INC1', status: 'RESOLVED', resolved: '2026-11-20 10:00', reported: '2026-12-04 10:00' }] }),
});

test('el plan de relacionar los antecedentes elegidos del periodo, con su nota [ANTECEDENTES]', async (t) => {
  const url = await servirComo(t, rutaPrepararAntecedentes(piezas(t)));
  const { status, body } = await pedir(`${url}/INC5/background/plan`, 'POST', { to: ['INC1'], days: 30 });
  assert.deepEqual([status, body.kind, body.parent, body.note], [200, 'new', 'INC5', 'Antecedentes: INC1 (resuelta el 20/11/2026). Relacionados en Remedy en un grupo nuevo, con INC5 de padre.']);
});

test('antes, la recurrencia; una que no es una issue no existe; sin elegir ninguna, no hay plan', async (t) => {
  const url = await servirComo(t, rutaPrepararAntecedentes(piezas(t, [])));
  assert.deepEqual([await pedir(`${url}/INC5/background/plan`, 'POST', { to: ['INC1'] }), await pedir(`${url}/x/background/plan`, 'POST', { to: ['INC1'] }), await pedir(`${url}/INC5/background/plan`, 'POST', null)], [
    { status: 409, body: { error: 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».' } },
    { status: 404, body: { error: 'No existe.' } },
    { status: 400, body: { error: 'Elige entre 1 y 20 incidencias para relacionar.' } },
  ]);
});
