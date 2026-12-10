import { test } from 'node:test';
import assert from 'node:assert/strict';
import { duenos, extraDeLosCentros, extraDeLosProblemas } from '../ayudantes-focos.js';
import { modeloDePrueba } from './ayudantes.js';
import { TODAS } from './constantes.js';
import { DIECISEIS_MODULOS, NINGUNA_ABIERTA, OTRO_PROBLEMA, PROBLEMAS, SIN_MOTIVO, SIN_RESOLVER, VEINTIUNA } from './constantes-limites.js';

test('la ficha de un centro: su módulo con más incidencias, con su parte, y sus major incidents', () => {
  const ficha = {}, sinModulo = {};
  extraDeLosCentros(modeloDePrueba())(ficha, TODAS);
  extraDeLosCentros(modeloDePrueba())(sinModulo, [4]);
  assert.deepEqual([ficha, sinModulo], [{ top: { label: 'Módulo 1', share: 0.5 }, mi: 2 }, { top: null, mi: 0 }]);
});

test('la ficha de un problema: en cuántos centros pasa y, si es uno solo, si se cierra siempre igual', () => {
  const fichas = [PROBLEMAS, SIN_RESOLVER, OTRO_PROBLEMA, SIN_MOTIVO].map((columnas) => {
    const ficha = {};
    extraDeLosProblemas(modeloDePrueba({ columnas, abiertas: NINGUNA_ABIERTA }))(ficha, [0, 1, 2, 3]);
    return ficha;
  });
  assert.deepEqual(fichas, [{ nce: 2, same: 2 / 3 }, { nce: 2, same: null }, { nce: 2, same: null }, { nce: 2, same: 0 }]);
});

test('quién lleva cada módulo: los 15 con más incidencias, cuántas personas, cuántas llevan el 80 % y las tres que más', () => {
  const lista = duenos(modeloDePrueba({ columnas: DIECISEIS_MODULOS, abiertas: Array(21).fill(0), filas: VEINTIUNA }), VEINTIUNA);
  assert.equal(lista.length, 15);
  assert.deepEqual([lista[0], lista.at(-1)], [{ k: 1, n: 5, people: 4, n80: 3, top: [{ k: 7, n: 2 }, { k: 8, n: 1 }, { k: 9, n: 1 }] }, { k: 15, n: 1, people: 1, n80: 1, top: [{ k: 7, n: 1 }] }]);
});
