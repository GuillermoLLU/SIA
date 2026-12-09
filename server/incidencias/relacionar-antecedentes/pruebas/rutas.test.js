import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, lecturaFalsa, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaRelacionarAntecedentes } from '../rutas.js';

const RECURRENCIA = [{ tag: 'RECURRENCIA', body: 'Sin recurrencia', visibility: 'internal', author_name: 'Ana', created_at: '2026-12-03T10:00:00Z', edited_at: null }];
const piezas = (t) => {
  const escritas = [];
  return {
    escritas,
    foto: fotoCon(t, [ESTA]),
    platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: RECURRENCIA, platform_add_issue_note: NOTA_NUEVA }),
    lectura: lecturaFalsa({ resueltas: [{ ...DE_RELACIONES, id: 'INC1', text: 'INC1', status: 'RESOLVED', resolved: '2026-11-20 10:00' }], relaciones: { INC1: { children: ['INC7'] } } }),
    enRemedy: { relacionar: async (hija, padre) => escritas.push([hija, padre]) > 0, anotar: async () => true },
  };
};

test('relaciona en Remedy los antecedentes confirmados, en su grupo, con la nota [ANTECEDENTES]', async (t) => {
  const p = piezas(t);
  const url = await servirComo(t, rutaRelacionarAntecedentes(p));
  assert.deepEqual(await pedir(`${url}/INC5/background`, 'POST', { to: ['INC1'], days: 7 }), { status: 200, body: { ok: true, kind: 'join', parent: 'INC1', links: [['INC5', 'INC1']] } });
  assert.deepEqual([p.escritas, p.platform.llamadas.at(-1)[2]], [[['INC5', 'INC1']], {
    p_issue: 'INC5', p_body: 'Antecedentes: INC1 (resuelta el 20/11/2026). Relacionados en Remedy con el grupo de INC1.', p_visibility: 'internal', p_tag: 'ANTECEDENTES',
  }]);
  assert.deepEqual(p.lectura.pedidas[0], ['resueltas', 7]);
});

test('una que no es una issue no existe; sin elegir ninguna no se relaciona', async (t) => {
  const url = await servirComo(t, rutaRelacionarAntecedentes(piezas(t)));
  assert.deepEqual([await pedir(`${url}/x/background`, 'POST', { to: ['INC1'] }), await pedir(`${url}/INC5/background`, 'POST', null)], [
    { status: 404, body: { error: 'No existe.' } }, { status: 400, body: { error: 'Elige entre 1 y 20 incidencias para relacionar.' } },
  ]);
});
