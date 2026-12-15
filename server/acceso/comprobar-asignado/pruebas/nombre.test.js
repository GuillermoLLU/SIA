import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mismoNombre, palabras } from '../ayudantes-nombre.js';

test('las palabras de un nombre: en mayúsculas, sin tildes, partidas por lo que no es letra ni cifra y sin las de una letra', () => {
  assert.deepEqual([palabras('María  Pérez-Álvarez'), palabras('josé l. 2º'), palabras(''), palabras(undefined), palabras('a b'), palabras('😀😀')], [['MARIA', 'PEREZ', 'ALVAREZ'], ['JOSE'], [], [], [], []]);
});

test('es el mismo nombre si trae al menos dos palabras y todas están en el asignado, sin mirar el orden, las mayúsculas ni las tildes', () => {
  assert.deepEqual([
    mismoNombre('JAVIER VARELA GONZALEZ', 'Javier Varela'),
    mismoNombre('JAVIER VARELA GONZALEZ', 'varela javier gonzález'),
    mismoNombre('MARÍA PÉREZ ÁLVAREZ', 'MARIA ALVAREZ'),
    mismoNombre('JAVIER VARELA GONZALEZ', 'JAVIER'),
    mismoNombre('JAVIER VARELA GONZALEZ', 'JAVIER VARELA PRIETO'),
    mismoNombre('', 'JAVIER VARELA'),
    mismoNombre(undefined, 'JAVIER VARELA'),
    mismoNombre('JAVIER VARELA', ''),
  ], [true, true, true, false, false, false, false, false]);
});
