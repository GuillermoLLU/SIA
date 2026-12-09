import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, lecturaFalsa, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, NOTA_NUEVA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaRelacionarRecurrencia } from '../rutas.js';

const piezas = (t, { lectura = lecturaFalsa(), notas = [] } = {}) => {
  const escritas = [];
  return {
    escritas,
    foto: fotoCon(t, [ESTA, { ...DE_RELACIONES, id: 'INC1', text: 'INC1' }]),
    platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: notas, platform_add_issue_note: NOTA_NUEVA }),
    lectura,
    enRemedy: { relacionar: async (hija, padre) => escritas.push([hija, padre]) > 0, anotar: async () => true },
  };
};

test('relaciona en Remedy lo confirmado, deja la nota y dice que tocan los antecedentes', async (t) => {
  const p = piezas(t);
  const url = await servirComo(t, rutaRelacionarRecurrencia(p));
  assert.deepEqual(await pedir(`${url}/INC5/recurrence`, 'POST', { to: ['INC1'] }), { status: 200, body: { ok: true, kind: 'new', parent: 'INC1', links: [['INC5', 'INC1']], next: 'search' } });
  assert.deepEqual([p.escritas, p.platform.llamadas.at(-1)[2].p_tag], [[['INC5', 'INC1']], 'RECURRENCIA']);
});

test('con los antecedentes ya anotados, no toca nada más', async (t) => {
  const notas = [{ tag: 'ANTECEDENTES', body: 'Ninguno', visibility: 'internal', author_name: 'Ana', created_at: '2026-12-03T10:00:00Z', edited_at: null }];
  const url = await servirComo(t, rutaRelacionarRecurrencia(piezas(t, { notas })));
  assert.equal((await pedir(`${url}/INC5/recurrence`, 'POST', { to: ['INC1'] })).body.next, null);
});

test('una que no es una issue no existe; sin elegir ninguna no se relaciona', async (t) => {
  const url = await servirComo(t, rutaRelacionarRecurrencia(piezas(t)));
  assert.deepEqual([await pedir(`${url}/x/recurrence`, 'POST', { to: ['INC1'] }), await pedir(`${url}/INC5/recurrence`, 'POST', null)], [
    { status: 404, body: { error: 'No existe.' } }, { status: 400, body: { error: 'Elige entre 1 y 20 incidencias para relacionar.' } },
  ]);
});
