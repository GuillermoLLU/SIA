import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoPorFuera, faltaPorFuera } from '../ayudantes-reglas-fuera.js';
import { ENLACE_LARGO, FALTA_EL_ENLACE, FALTA_LA_PLATAFORMA, NOTA_LARGA, PLATAFORMA_LARGA } from '../constantes.js';
import { POR_FUERA } from './constantes-puras.js';

test('lo que falta para registrar: la plataforma y el enlace, sin contar los espacios; con todo, nada', () => {
  assert.deepEqual([
    faltaPorFuera(POR_FUERA),
    faltaPorFuera({ ...POR_FUERA, plataforma: '' }),
    faltaPorFuera({ ...POR_FUERA, plataforma: ' \n ' }),
    faltaPorFuera({ ...POR_FUERA, enlace: '' }),
    faltaPorFuera({ ...POR_FUERA, enlace: '   ' }),
    faltaPorFuera({ plataforma: '', enlace: '', nota: '' }),
  ], ['', FALTA_LA_PLATAFORMA, FALTA_LA_PLATAFORMA, FALTA_EL_ENLACE, FALTA_EL_ENLACE, FALTA_LA_PLATAFORMA]);
});

test('los límites: la plataforma hasta 100, el enlace hasta 500 y la nota hasta 4.000, sin contar los espacios de los lados y un emoji como uno', () => {
  assert.deepEqual([
    faltaPorFuera({ ...POR_FUERA, plataforma: 'x'.repeat(100) }),
    faltaPorFuera({ ...POR_FUERA, plataforma: ` ${'😀'.repeat(100)} ` }),
    faltaPorFuera({ ...POR_FUERA, plataforma: 'x'.repeat(101) }),
    faltaPorFuera({ ...POR_FUERA, enlace: 'x'.repeat(500) }),
    faltaPorFuera({ ...POR_FUERA, enlace: '😀'.repeat(500) }),
    faltaPorFuera({ ...POR_FUERA, enlace: 'x'.repeat(501) }),
    faltaPorFuera({ ...POR_FUERA, nota: 'x'.repeat(4000) }),
    faltaPorFuera({ ...POR_FUERA, nota: ` ${'😀'.repeat(4000)} ` }),
    faltaPorFuera({ ...POR_FUERA, nota: 'x'.repeat(4001) }),
  ], ['', '', PLATAFORMA_LARGA, '', '', ENLACE_LARGO, '', '', NOTA_LARGA]);
});

test('los textos de lo que falta y el aviso de que queda pendiente en Remedy', () => {
  assert.deepEqual([FALTA_LA_PLATAFORMA, PLATAFORMA_LARGA, FALTA_EL_ENLACE, ENLACE_LARGO, NOTA_LARGA, avisoPorFuera('INC1')], [
    'Falta la plataforma usada para escalar.',
    'La plataforma no puede pasar de 100 caracteres.',
    'Falta el enlace o el ticket del escalado.',
    'El enlace o el ticket no puede pasar de 500 caracteres.',
    'La nota no puede pasar de 4.000 caracteres.',
    'Pendiente registrar en Remedy el escalado por fuera de INC1: aún no está integrado.',
  ]);
});
