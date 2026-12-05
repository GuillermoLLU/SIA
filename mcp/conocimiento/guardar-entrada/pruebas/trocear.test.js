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
  ['con un emoji en el límite', `${a(499)}😀${a(100)}`, [a(499), `${a(75)}😀${a(100)}`]],
  ['con un emoji justo antes del límite', `${a(498)}😀${a(100)}`, [`${a(498)}😀`, `${a(73)}😀${a(100)}`]],
  ['con un emoji donde empieza el solape', `${a(424)}😀${a(175)}`, [`${a(424)}😀${a(74)}`, `😀${a(175)}`]],
  ['con un emoji que acaba donde empieza el solape', `${a(423)}😀${a(175)}`, [`${a(423)}😀${a(75)}`, a(175)]],
  ['de emojis seguidos', '😀'.repeat(400), ['😀'.repeat(250), '😀'.repeat(188)]],
  ['con un signo del final del plano básico en el límite', `${a(499)}\uffff${a(100)}`, [`${a(499)}\uffff`, `${a(74)}\uffff${a(100)}`]],
]) {
  test(`un texto ${caso}`, () => assert.deepEqual(trocear(texto), trozos));
}
