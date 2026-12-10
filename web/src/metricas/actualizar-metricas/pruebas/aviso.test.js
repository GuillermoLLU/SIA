import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeLaActualizacion } from '../ayudantes-aviso.js';
import { CUENTAS, DATOS, DATOS_SIN_JIRA, JIRA, MILES, SIN_CAMBIOS } from './constantes.js';

test('con nuevas o actualizadas, cuántas de cada; con lo que dice Jira detrás', () => {
  assert.equal(avisoDeLaActualizacion(CUENTAS, DATOS), `Informe actualizado: 2 nuevas y 1 actualizadas. Jira: ${JIRA}`);
  assert.equal(avisoDeLaActualizacion({ ...SIN_CAMBIOS, updated: 3 }, DATOS_SIN_JIRA), 'Informe actualizado: 0 nuevas y 3 actualizadas.');
  assert.equal(avisoDeLaActualizacion({ ...SIN_CAMBIOS, inserted: 4 }, DATOS_SIN_JIRA), 'Informe actualizado: 4 nuevas y 0 actualizadas.');
});

test('sin cambios, lo dice; sin datos o sin mensaje de Jira, no lo nombra', () => {
  assert.equal(avisoDeLaActualizacion(SIN_CAMBIOS, null), 'Informe actualizado: sin cambios desde la última vez.');
  assert.equal(avisoDeLaActualizacion(SIN_CAMBIOS, { meta: { jira: {} } }), 'Informe actualizado: sin cambios desde la última vez.');
});

test('las cifras, redondeadas y con los miles separados', () => {
  assert.equal(avisoDeLaActualizacion(MILES, DATOS_SIN_JIRA), 'Informe actualizado: 1234 nuevas y 56.789 actualizadas.');
  assert.equal(avisoDeLaActualizacion({ ...SIN_CAMBIOS, inserted: 2.6 }, DATOS_SIN_JIRA), 'Informe actualizado: 3 nuevas y 0 actualizadas.');
});
