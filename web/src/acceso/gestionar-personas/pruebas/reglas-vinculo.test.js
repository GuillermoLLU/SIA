import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conApellido, estadoDelVinculo } from '../ayudantes-reglas-vinculo.js';
import { NADIE_EN_REMEDY, SIN_FOTO_DE_REMEDY, VARIOS_EN_REMEDY } from '../constantes.js';

test('hay nombre y apellido con dos palabras de al menos dos letras o cifras, con tildes y separadas por lo que sea', () => {
  assert.deepEqual(
    ['JAVIER VARELA', 'JOSÉ-LUIS', 'MARÍA  PÉREZ', 'ANA 22', 'JAVIER', 'JAVIER V', 'A B', '', '   ', '😀 😀', 'X'.repeat(80)].map(conApellido),
    [true, true, true, true, false, false, false, false, false, false, false],
  );
});

test('el estado del vínculo: sin foto, lo dice sin tono; sin nadie o con varios, avisa sin nombres; con uno, vinculado con su nombre', () => {
  assert.deepEqual([
    estadoDelVinculo({ taken: null, matches: 0, name: null }),
    estadoDelVinculo({ taken: 'T', matches: 0, name: null }),
    estadoDelVinculo({ taken: 'T', matches: 2, name: null }),
    estadoDelVinculo({ taken: 'T', matches: 1, name: 'JAVIER VARELA GONZALEZ' }),
  ], [
    { tono: '', texto: SIN_FOTO_DE_REMEDY },
    { tono: 'aviso', texto: NADIE_EN_REMEDY },
    { tono: 'aviso', texto: VARIOS_EN_REMEDY },
    { tono: 'ok', texto: 'Vinculado con las issues de Remedy de JAVIER VARELA GONZALEZ.' },
  ]);
  assert.deepEqual([SIN_FOTO_DE_REMEDY, NADIE_EN_REMEDY, VARIOS_EN_REMEDY], [
    'Sin foto de Remedy cargada: no se puede comprobar el vínculo.',
    'Sin issues en Remedy con ese nombre: no se vinculará ninguna.',
    'Hay varias personas en Remedy con ese nombre: añade otro apellido.',
  ]);
});
