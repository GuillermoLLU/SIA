import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nombreDelLado, nombresDeLosLados, notaPorPersona, volumenPorLado } from '../ayudantes-lados.js';
import { EMPRESA_Y_PERSONA, EMPRESAS_SOLAS, FUERA_Y_PERSONA, LISTAS, SIN_PERSONAS_EN_UN_LADO } from './constantes-lados.js';

test('el nombre de cada lado: comparando con personas, la empresa es la media de su equipo; si no, su nombre', () => {
  assert.deepEqual([nombreDelLado(EMPRESA_Y_PERSONA, 0), nombreDelLado(EMPRESA_Y_PERSONA, 1), nombreDelLado(EMPRESAS_SOLAS, 0), nombresDeLosLados(EMPRESA_Y_PERSONA), nombresDeLosLados(EMPRESAS_SOLAS)],
    ['Media de Indra', 'Ana', 'Indra', ['Media de Indra', 'Ana'], null]);
});

test('el volumen de cada lado: su total entre lo que se divida; con personas, entre ellas; sin personas, sin dato', () => {
  assert.deepEqual([volumenPorLado(EMPRESAS_SOLAS, LISTAS), volumenPorLado(EMPRESAS_SOLAS, LISTAS, 3), volumenPorLado(EMPRESA_Y_PERSONA, LISTAS, 2), volumenPorLado(SIN_PERSONAS_EN_UN_LADO, LISTAS)],
    [[{ n: 6, v: 6 }, { n: 3, v: 3 }], [{ n: 6, v: 2 }, { n: 3, v: 1 }], [{ n: 3, v: 1 }, { n: 1, v: 1.5 }], [{ n: 2, v: 3 }, { n: 0, v: null }]]);
});

test('la nota por persona: con personas, cómo se cuenta y cuántas tiene cada lado; si no, nada', () => {
  assert.deepEqual([notaPorPersona(EMPRESA_Y_PERSONA), notaPorPersona(EMPRESAS_SOLAS)],
    [' · por persona: lo de cada lado entre sus personas; el equipo, quien ha tenido actividad en los 30 días antes del final del periodo (Media de Indra: 3 · Ana: 1)', '']);
});

test('lo de fuera de las dos empresas, por su nombre', () => {
  assert.equal(nombreDelLado(FUERA_Y_PERSONA, 0), 'Media de Sin asignar / fuera');
});
