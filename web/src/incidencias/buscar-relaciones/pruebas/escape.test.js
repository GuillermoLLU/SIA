import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tecla } from '../../../ui/pruebas/ayudantes-dom.js';
import { CAMPOS } from '../constantes.js';
import { enMarca, enviar, marcar, montar, ok, pulsar } from './ayudantes.js';
import { DETALLE, PLAN_NUEVO, RECURRENCIA } from './constantes.js';

const R = '/api/issues/INC5/recurrence';

test('Escape cierra, por orden, el selector abierto, el plan, el detalle y la ventana', async (t) => {
  const m = montar(t, { [`GET ${R}`]: ok(RECURRENCIA), [`POST ${R}/plan`]: ok(PLAN_NUEVO), 'GET /api/issues/INC1/detail': ok({ issue: DETALLE }) });
  await pulsar(enMarca(m.raiz, 'abrir'));
  const boton = m.raiz.querySelector('#rel-centro');
  boton.setAttribute('aria-expanded', 'true');
  tecla(document, 'Escape');
  assert.deepEqual([boton.getAttribute('aria-expanded'), Boolean(m.ventana())], ['false', true]);
  await marcar(m.raiz, CAMPOS.elegida, 'INC1');
  assert.ok(m.ventana().textContent.includes('1 elegida: INC1'));
  await enviar(m.raiz);
  tecla(document, 'Escape');
  assert.deepEqual([enMarca(m.raiz, 'confirmacion'), Boolean(m.ventana())], [null, true]);
  await pulsar(m.raiz.querySelector('[data-rel-detail="INC1"]'));
  tecla(document, 'Escape');
  assert.deepEqual([m.raiz.querySelector('[data-rel-detail-box]').hidden, Boolean(m.ventana())], [true, true]);
  tecla(document, 'Escape');
  assert.equal(m.ventana(), null);
});
