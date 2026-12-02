import { test } from 'node:test';
import assert from 'node:assert/strict';
import { opcionesDe } from '../opciones.js';

for (const [argumentos, conAcceso, solo] of [
  [[], false, []],
  [['--with-access'], true, []],
  [['--only=SGA'], false, ['SGA']],
  [['--only=SGA,SISU', '--with-access'], true, ['SGA', 'SISU']],
  [['--only=SGA', '--only=SISU'], false, ['SGA', 'SISU']],
  [['--only= SGA , El otro '], false, ['SGA', 'El otro']],
  [['--only=--only='], false, ['--only=']],
]) {
  test(`${JSON.stringify(argumentos)} se entiende`, () => {
    assert.deepEqual(opcionesDe(argumentos), { conAcceso, solo });
  });
}

for (const [argumentos, ajeno] of [[['SGA'], 'SGA'], [['--with-access', '--con-acceso'], '--con-acceso'], [['a', 'b'], 'a'], [['--only'], '--only'], [[''], ''], [['--with-access=1'], '--with-access=1'], [['x--only=SGA'], 'x--only=SGA']]) {
  test(`${JSON.stringify(argumentos)} no se entiende`, () => {
    assert.throws(() => opcionesDe(argumentos), { message: `no se entiende «${ajeno}». Uso: node scripts/conocimiento/copiar-conocimiento/copiar-conocimiento.js [--with-access] [--only=proyecto,proyecto]` });
  });
}

for (const argumento of ['--only=', '--only=  ', '--only=SGA,', '--only=,SGA', '--only=SGA, ,SISU']) {
  test(`${JSON.stringify(argumento)}: falta el nombre de un proyecto`, () => {
    assert.throws(() => opcionesDe([argumento]), { message: 'falta el nombre de un proyecto en --only=' });
  });
}
