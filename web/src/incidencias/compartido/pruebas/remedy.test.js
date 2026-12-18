import { test } from 'node:test';
import assert from 'node:assert/strict';
import { faltaEstablecerEnRemedy, faltaQuitarEnRemedy } from '../ayudantes-remedy.js';

test('lo que falta establecer en Remedy: una relación en singular y varias en plural, con su padre', () => {
  assert.deepEqual([faltaEstablecerEnRemedy([{ parent: 'INC2', child: 'INC1' }]), faltaEstablecerEnRemedy([{ parent: 'INC2', child: 'INC1' }, { parent: 'INC2', child: 'INC3' }])], [
    'Falta establecer la relación en Remedy: INC1 como hija de INC2.',
    'Falta establecer las relaciones en Remedy: INC1, INC3 como hijas de INC2.',
  ]);
});

test('lo que falta quitar en Remedy: la hija y su padre', () => {
  assert.equal(faltaQuitarEnRemedy({ parent: 'INC1', child: 'INC2' }), 'Falta quitar la relación en Remedy: INC2 como hija de INC1.');
});
