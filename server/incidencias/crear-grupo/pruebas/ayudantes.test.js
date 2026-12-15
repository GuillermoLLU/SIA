import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { notaDeGrupo, origenesDe, porCriticidadYEdad, problemaDelGrupo } from '../ayudantes.js';

const SUELTAS = [{ id: 'INC2' }, { id: 'INC3' }];

for (const [cuerpo, problema] of [
  [{ children: ['INC2'], problem: 'PDA sin red' }, null],
  [{ children: ['INC2', 'INC3'], problem: ` ${'😀'.repeat(1000)} ` }, null],
  [{ children: ['INC2'], problem: '😀'.repeat(1001) }, 'El problema admite hasta 1.000 caracteres.'],
  [{ children: [], problem: 'x' }, 'Marca al menos una incidencia con el mismo problema.'],
  [{ problem: 'x' }, 'Marca al menos una incidencia con el mismo problema.'],
  [{ children: 'INC2', problem: 'x' }, 'Marca al menos una incidencia con el mismo problema.'],
  [{ children: ['INC2', 'INC2'], problem: 'x' }, 'Una de las marcadas ya no se puede agrupar: vuelve a buscar.'],
  [{ children: ['INC9'], problem: 'x' }, 'Una de las marcadas ya no se puede agrupar: vuelve a buscar.'],
  [{ children: ['INC2', 5], problem: 'x' }, 'Una de las marcadas ya no se puede agrupar: vuelve a buscar.'],
  [{ children: ['INC2'] }, 'Escribe el problema que comparten.'],
  [{ children: ['INC2'], problem: '   ' }, 'Escribe el problema que comparten.'],
  [{ children: ['INC2'], problem: 7 }, 'Escribe el problema que comparten.'],
]) {
  test(`agrupar ${JSON.stringify(cuerpo).slice(0, 60)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDelGrupo(cuerpo, SUELTAS), problema));
}

test('la padre del grupo: la de mayor criticidad, a igualdad la más antigua y, si no, por su código', () => {
  const media = issue('INC1', { priority: 'MEDIUM', reported: '2026-10-01 08:00' });
  const altaNueva = issue('INC3', { priority: 'HIGH', reported: '2026-10-05 08:00' });
  const altaVieja = issue('INC4', { priority: 'HIGH', reported: '2026-10-02 08:00' });
  const altaGemela = issue('INC2', { priority: 'HIGH', reported: '2026-10-02 08:00' });
  const rara = issue('INC5', { priority: 'RARA', reported: '2020-01-01 08:00' });
  assert.deepEqual([media, rara, altaNueva, altaVieja, altaGemela].sort(porCriticidadYEdad).map(({ id }) => id), ['INC2', 'INC4', 'INC3', 'INC1', 'INC5']);
  assert.deepEqual([[rara, issue('INC6', { priority: 'RARA', reported: '2019-01-01 08:00' })].sort(porCriticidadYEdad).map(({ id }) => id), [issue('INC6', { priority: 'CRITICAL' }), altaVieja].sort(porCriticidadYEdad)[0].id], [['INC6', 'INC5'], 'INC6']);
});

test('la nota del grupo: el problema sin espacios a los lados, la padre y las hijas', () => {
  assert.equal(notaDeGrupo('  PDA sin red ', 'INC2', ['INC1', 'INC3']), 'Nuevo grupo de incidencias recurrentes que tratan el problema: PDA sin red. Padre: INC2; hijas: INC1, INC3.');
});

test('los orígenes de cada incidencia de la foto, para la base', () => {
  const foto = { buscar: (id) => ({ INC1: issue('INC1'), INC2: issue('INC2', { sisu: true }) })[id] };
  assert.deepEqual([origenesDe(foto, ['INC1', 'INC2']), origenesDe(foto, [])], [{ INC1: 'SGA', INC2: 'SISU' }, {}]);
});
