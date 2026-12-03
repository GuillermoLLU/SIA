import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deChat, reconciliar, sePuedeTraer } from '../ayudantes-reglas.js';
import { LOCAL } from './constantes.js';

test('los de una issue no son del Chat', () => assert.deepEqual(deChat([{ id: 's1' }, { id: 's2', issue: 'INC1' }, { id: 's3', issue: '' }]).map(({ id }) => id), ['s1', 's3']));

test('sin chats no hay ninguno', () => assert.deepEqual(deChat([]), []));

for (const [cual, local, lista, acciones] of [
  ['la portada conectada', {}, [], []],
  ['la portada caída', { caido: true }, [], ['conectar']],
  ['uno que sigue', { remoto: 's1', lanzado: true }, [{ id: 's1', attached: true }], []],
  ['uno que ya no está, con su socket', { remoto: 's1', lanzado: true }, [], []],
  ['uno pasivo que sigue', { remoto: 's1', pasivo: true }, [{ id: 's1', attached: true }], []],
  ['uno pasivo que queda libre', { remoto: 's1', pasivo: true }, [{ id: 's1', attached: false }], []],
  ['uno pasivo que ya no está', { remoto: 's1', pasivo: true }, [], ['quitar']],
  ['uno perdido y libre', { remoto: 's1', lanzado: true, perdido: true }, [{ id: 's1', attached: false }], ['reenganchar']],
  ['uno perdido que tiene otra', { remoto: 's1', lanzado: true, perdido: true }, [{ id: 's1', attached: true }], ['pasarAPasivo']],
  ['uno perdido que ya no está', { remoto: 's1', lanzado: true, perdido: true }, [], ['darPorMuerto']],
  ['uno perdido que arrancaba y ya no está', { remoto: 's1', lanzado: true, perdido: true, abriendo: true }, [], ['quitar']],
  ['uno que arranca, con su socket, y aún no está', { remoto: 's1', lanzado: true, abriendo: true }, [], []],
  ['uno perdido y el de una issue con su id', { remoto: 's1', lanzado: true, perdido: true }, [{ id: 's1', issue: 'INC1', attached: false }], ['darPorMuerto']],
]) {
  test(`con ${cual} ${acciones.length ? `se hace ${acciones}` : 'no se hace nada'}`, () => {
    const { sobran, acciones: hechas } = reconciliar([{ ...LOCAL, ...local, id: 7 }], lista, new Set());
    assert.deepEqual([sobran, hechas], [acciones.includes('quitar') ? [7] : [], acciones.filter((hacer) => hacer !== 'quitar').map((hacer) => ({ id: 7, hacer }))]);
  });
}

for (const [cual, locales, cerrados, nuevos] of [
  ['uno que no se conoce', [LOCAL], [], ['s1', 's2']],
  ['uno de aquí', [{ ...LOCAL, remoto: 's1' }], [], ['s2']],
  ['uno cerrado aquí', [LOCAL], ['s2'], ['s1']],
  ['uno que arranca aquí sin saberse cuál', [{ ...LOCAL, lanzado: true }], [], []],
  ['uno que arranca aquí, ya sabido', [{ ...LOCAL, lanzado: true, remoto: 's1' }], [], ['s2']],
  ['ninguno aquí', [], [], ['s1', 's2']],
]) {
  test(`con ${cual} son nuevos ${JSON.stringify(nuevos)}`, () => {
    assert.deepEqual(reconciliar(locales, [{ id: 's1' }, { id: 's2' }, { id: 's3', issue: 'INC1' }], new Set(cerrados)).nuevos.map(({ id }) => id), nuevos);
  });
}

test('de los cerrados se olvidan los que ya no están', () => assert.deepEqual([...reconciliar([], [{ id: 's1' }], new Set(['s1', 's2'])).cerrados], ['s1']));

for (const [estado, si] of [[{ remoto: 's1', pasivo: true, perdido: false }, true], [{ remoto: 's1', pasivo: false, perdido: true }, true], [{ remoto: 's1', pasivo: false, perdido: false }, false], [{ remoto: null, pasivo: true, perdido: true }, false]]) {
  test(`${JSON.stringify(estado)} ${si ? 'se puede traer' : 'no se trae'}`, () => assert.equal(sePuedeTraer(estado), si));
}
