import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trocear } from '../trocear.js';

const a = (veces) => 'a'.repeat(veces);

for (const [caso, texto, trozos] of [
  ['vacío', '', []],
  ['solo espacios', '   ', []],
  ['de una letra', 'a', ['a']],
  ['corto', ' hola ñ 😀 ', ['hola ñ 😀']],
  ['de 500 justos', a(500), [a(500)]],
  ['de 500 justos con un espacio dentro', `${a(300)} ${a(199)}`, [`${a(300)} ${a(199)}`]],
  ['de 500 justos con espacios alrededor', `  ${a(500)}  `, [a(500)]],
  ['de 501 sin dónde cortar', a(501), [a(500), a(76)]],
  ['de 925 sin dónde cortar', a(925), [a(500), a(500)]],
  ['de 926 sin dónde cortar', a(926), [a(500), a(500), a(76)]],
  ['con un espacio pasada la mitad', `${a(251)} ${a(400)}`, [a(251), `${a(74)} ${a(400)}`]],
  ['con un espacio justo en la mitad', `${a(250)} ${a(400)}`, [`${a(250)} ${a(249)}`, a(226)]],
  ['con punto y espacio antes que otro espacio', `${a(300)}. ${a(50)} ${a(300)}`, [`${a(300)}. ${a(50)}`, `${a(22)}. ${a(50)} ${a(300)}`]],
  ['con párrafo', `${a(300)}\n\n${a(300)}`, [a(300), `${a(74)}\n\n${a(300)}`]],
  ['con un trozo que empieza en un espacio', `${a(425)} ${a(73)} ${a(300)}`, [`${a(425)} ${a(73)}`, `${a(73)} ${a(300)}`]],
  ['con un hueco más largo que un trozo', `${a(10)}${' '.repeat(1500)}${a(10)}`, [a(10), a(10)]],
  ['con punto al final de una frase y sin más espacios', `${a(300)}. ${a(300)}`, [`${a(300)}.`, `${a(73)}. ${a(300)}`]],
]) {
  test(`un texto ${caso}`, () => assert.deepEqual(trocear(texto), trozos));
}
