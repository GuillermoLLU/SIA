import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LUIS } from '../../compartido/pruebas/constantes.js';
import { problemaDelTraspaso } from '../ayudantes.js';

for (const [cuerpo, problema] of [
  [{ to: LUIS.id, comment: 'x' }, null],
  [{ to: LUIS.id, comment: ` ${'😀'.repeat(4000)} ` }, null],
  [{ to: LUIS.id, comment: '😀'.repeat(4001) }, 'El motivo admite hasta 4.000 caracteres.'],
  [{ to: LUIS.id, comment: '' }, 'Escribe el motivo del traspaso.'],
  [{ to: LUIS.id, comment: ' \n ' }, 'Escribe el motivo del traspaso.'],
  [{ to: LUIS.id }, 'Escribe el motivo del traspaso.'],
  [{ to: LUIS.id, comment: 5 }, 'Escribe el motivo del traspaso.'],
  [{ to: 'luis', comment: 'x' }, 'Elige a qué compañero traspasarla.'],
  [{ to: 7, comment: 'x' }, 'Elige a qué compañero traspasarla.'],
  [{}, 'Elige a qué compañero traspasarla.'],
]) {
  test(`traspasar ${JSON.stringify(cuerpo).slice(0, 60)}: ${problema ?? 'vale'}`, () => assert.equal(problemaDelTraspaso(cuerpo), problema));
}
