import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaAlAnadir } from '../ayudantes.js';
import { antecedentesDe, notaDeRecurrencia, recortada } from '../ayudantes-notas.js';
import { PADRE, SUELTAS } from './constantes.js';

const CANDIDATAS = { group: PADRE, loose: SUELTAS };

for (const [caso, cuerpo, candidatas, problema] of [
  ['sueltas del mismo módulo, a un grupo abierto', { children: ['INC3', 'INC4'] }, CANDIDATAS, null],
  ['una sola', { children: ['INC3'] }, CANDIDATAS, null],
  ['una que no está en un grupo', { children: ['INC3'] }, { group: null, loose: SUELTAS }, 'Esta incidencia no está en un grupo.'],
  ['un grupo con la padre resuelta', { children: ['INC3'] }, { group: { ...PADRE, status: 'RESOLVED' }, loose: SUELTAS }, 'La padre del grupo ya no está abierta: no admite más incidencias.'],
  ['un grupo con la padre pendiente', { children: ['INC3'] }, { group: { ...PADRE, status: 'PENDING' }, loose: SUELTAS }, null],
  ['sin marcar ninguna', { children: [] }, CANDIDATAS, 'Marca al menos una incidencia para añadir al grupo.'],
  ['sin la lista', {}, CANDIDATAS, 'Marca al menos una incidencia para añadir al grupo.'],
  ['con algo que no es una lista', { children: 'INC3' }, CANDIDATAS, 'Marca al menos una incidencia para añadir al grupo.'],
  ['una repetida', { children: ['INC3', 'INC3'] }, CANDIDATAS, 'Una de las marcadas ya no se puede añadir: vuelve a buscar.'],
  ['una que no es suelta', { children: ['INC3', 'INC6'] }, CANDIDATAS, 'Una de las marcadas ya no se puede añadir: vuelve a buscar.'],
  ['50, el máximo', { children: Array.from({ length: 50 }, (_, k) => `INC${100 + k}`) }, { group: PADRE, loose: Array.from({ length: 50 }, (_, k) => ({ id: `INC${100 + k}` })) }, null],
  ['51, una de más', { children: Array.from({ length: 51 }, (_, k) => `INC${100 + k}`) }, { group: PADRE, loose: Array.from({ length: 51 }, (_, k) => ({ id: `INC${100 + k}` })) }, 'Como mucho se añaden 50 incidencias de una vez.'],
]) {
  test(`añadir al grupo ${caso}: ${problema ?? 'vale'}`, () => assert.equal(problemaAlAnadir(cuerpo, candidatas), problema));
}

test('la nota de recurrencia: la padre, su texto y si está escalada', () => {
  assert.deepEqual([notaDeRecurrencia(PADRE), notaDeRecurrencia({ ...PADRE, jira: 'SGAEWMSAP-7' })], ['Recurrente con INC2 (PDA sin red), que no está escalada.', 'Recurrente con INC2 (PDA sin red), que está escalada en SGAEWMSAP-7.']);
});

test('los antecedentes del grupo: la última nota de SIA de la padre, si no la de Remedy y, si no, sin antecedentes', () => {
  const padre = { worklog: [{ at: '2026-10-02 10:00', who: 'ANA', text: '[ANTECEDENTES] De Remedy.' }] };
  assert.deepEqual([
    antecedentesDe(padre, [{ tag: 'ANTECEDENTES', body: 'Primera.' }, { tag: 'CALLOK', body: 'x' }, { tag: 'ANTECEDENTES', body: 'Última.' }]),
    antecedentesDe(padre, [{ tag: null, body: 'x' }]),
    antecedentesDe({ worklog: [] }, []),
  ], ['Última.', 'De Remedy.', 'Sin antecedentes.']);
});

test('una nota larga se recorta a 4.000 caracteres y dice que sigue en la padre; una corta, tal cual', () => {
  const larga = recortada('x'.repeat(5000));
  assert.deepEqual([recortada('corta'), recortada('x'.repeat(4000)) === 'x'.repeat(4000), larga.length, larga.endsWith(' … (sigue en los antecedentes de la padre)'), recortada('')], ['corta', true, 4000, true, '']);
});
