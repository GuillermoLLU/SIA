import { test } from 'node:test';
import assert from 'node:assert/strict';
import { problemaDeLosFicheros } from '../ayudantes-ficheros.js';
import { CUERPOS_SIN_FICHEROS, EN_EL_LIMITE, FICHERO_MAL, FICHEROS_MAL, FUERA_DEL_LIMITE, MD, RUTA_MAL, RUTAS_QUE_NO_VALEN, RUTAS_QUE_VALEN, SIN_FICHEROS } from './constantes.js';

for (const ficheros of [[MD], ...EN_EL_LIMITE.map((otros) => [MD, ...otros])]) {
  test(`unos ficheros que valen: ${JSON.stringify(ficheros).slice(0, 60)}`, () => {
    assert.equal(problemaDeLosFicheros(ficheros), null);
  });
}

test('un fichero con el nombre de una carpeta interior de otra ruta vale', () => {
  assert.equal(problemaDeLosFicheros([MD, { path: 'b', content: 'x' }, { path: 'a/b/c.md', content: 'x' }]), null);
});

test('con varios problemas, dice el del primer fichero', () => {
  assert.equal(problemaDeLosFicheros([{ path: 'a*b.md', content: 'x' }, { path: 'otro.md' }]), RUTA_MAL);
});

for (const ruta of RUTAS_QUE_VALEN) {
  test(`una ruta que vale: ${ruta}`, () => {
    assert.equal(problemaDeLosFicheros([{ path: ruta, content: 'x' }]), null);
  });
}

for (const [ficheros, motivo] of [
  ...FUERA_DEL_LIMITE,
  ...RUTAS_QUE_NO_VALEN.map((ruta) => [[MD, { path: ruta, content: 'x' }], RUTA_MAL]),
  ...CUERPOS_SIN_FICHEROS.map((cuerpo) => [cuerpo?.files, SIN_FICHEROS]),
  ...FICHEROS_MAL.map((ficheros) => [ficheros, FICHERO_MAL]),
]) {
  test(`unos ficheros que no valen, con su motivo: ${JSON.stringify(ficheros)?.slice(0, 60)} → ${motivo}`, () => {
    assert.equal(problemaDeLosFicheros(ficheros), motivo);
  });
}
