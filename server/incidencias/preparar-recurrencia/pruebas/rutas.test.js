import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, lecturaFalsa, plataformaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA, QUIEN } from '../../compartido/pruebas/constantes.js';
import { rutaPrepararRecurrencia } from '../rutas.js';

const piezas = (t, lectura = lecturaFalsa({ relaciones: { INC1: { children: ['INC7'] } } })) => ({
  foto: fotoCon(t, [ESTA, { ...DE_RELACIONES, id: 'INC1', text: 'INC1' }]),
  platform: plataformaFalsa({ platform_issue_claims: [{ issue_id: 'INC5', user_id: QUIEN.user.id }], platform_issue_notes: [] }),
  lectura,
});

test('el plan de relacionarla con las elegidas, con sus relaciones de Remedy ahora, sin escribir nada', async (t) => {
  const url = await servirComo(t, rutaPrepararRecurrencia(piezas(t)));
  const { status, body } = await pedir(`${url}/INC5/recurrence/plan`, 'POST', { to: ['INC1'] });
  assert.deepEqual([status, body.kind, body.parent, body.links, body.members.map((m) => m.id)], [200, 'join', 'INC1', [['INC5', 'INC1']], ['INC5', 'INC1']]);
});

test('una que no es una issue no existe; sin elegir ninguna o sin Remedy, no hay plan', async (t) => {
  const url = await servirComo(t, rutaPrepararRecurrencia(piezas(t)));
  const sinRemedy = await servirComo(t, rutaPrepararRecurrencia(piezas(t, lecturaFalsa({ relaciones: null }))));
  assert.deepEqual([await pedir(`${url}/x/recurrence/plan`, 'POST', { to: ['INC1'] }), await pedir(`${url}/INC5/recurrence/plan`, 'POST', null), await pedir(`${sinRemedy}/INC5/recurrence/plan`, 'POST', { to: ['INC1'] })], [
    { status: 404, body: { error: 'No existe.' } },
    { status: 400, body: { error: 'Elige entre 1 y 20 incidencias para relacionar.' } },
    { status: 409, body: { error: 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' } },
  ]);
});
