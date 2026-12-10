import { test } from 'node:test';
import assert from 'node:assert/strict';
import { laDe, planDe } from '../ayudantes-reglas.js';
import { PROYECTOS } from './constantes.js';

for (const [cual, datos, plan] of [
  ['con su proyecto', { copilot: { available: true }, proyectos: PROYECTOS, origen: 'SGA' }, { proyectos: [2] }],
  ['escrito de otra forma', { copilot: { available: true }, proyectos: PROYECTOS, origen: 'SISU' }, { proyectos: [3] }],
  ['sin Copilot', { copilot: { available: false }, proyectos: PROYECTOS, origen: 'SGA' }, { problema: 'Copilot no está instalado en este equipo.' }],
  ['sin su proyecto', { copilot: { available: true }, proyectos: PROYECTOS.slice(0, 1), origen: 'SGA' }, { problema: 'No tienes acceso al conocimiento de SGA.' }],
  ['sin proyectos', { copilot: { available: true }, proyectos: [], origen: 'SISU' }, { problema: 'No tienes acceso al conocimiento de SISU.' }],
]) {
  test(`${cual} el plan es ${JSON.stringify(plan)}`, () => assert.deepEqual(planDe(datos), plan));
}

for (const [issue, id] of [['INC1', 's2'], ['INC2', 's3'], ['INC3', undefined], ['', undefined]]) {
  test(`la sesión de «${issue}» es ${id}`, () => assert.equal(laDe(issue, [{ id: 's1' }, { id: 's2', issue: 'INC1' }, { id: 's3', issue: 'INC2' }, { id: 's4', issue: 'INC1' }])?.id, id));
}
