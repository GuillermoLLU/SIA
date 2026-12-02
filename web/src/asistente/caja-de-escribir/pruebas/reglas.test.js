import { test } from 'node:test';
import assert from 'node:assert/strict';
import { botonesDe, envia, esEscape, extensionDe, mensajeDe, seguidos, sinTurno } from '../ayudantes-reglas.js';
import { FOTO, NOTAS } from './constantes.js';

for (const [tecla, si] of [
  [{ key: 'Enter', shiftKey: false, isComposing: false }, true],
  [{ key: 'Enter', shiftKey: true, isComposing: false }, false],
  [{ key: 'Enter', shiftKey: false, isComposing: true }, false],
  [{ key: 'a', shiftKey: false, isComposing: false }, false],
  [{ key: 'A', shiftKey: false, isComposing: false }, false],
  [{ key: '', shiftKey: false, isComposing: false }, false],
]) {
  test(`${JSON.stringify(tecla)} ${si ? 'envía' : 'no envía'}`, () => assert.equal(envia(tecla), si));
}

for (const [tecla, si] of [
  [{ key: 'Escape', isComposing: false }, true],
  [{ key: 'Escape', isComposing: true }, false],
  [{ key: 'Enter', isComposing: false }, false],
  [{ key: 'z', isComposing: false }, false],
  [{ key: '', isComposing: false }, false],
]) {
  test(`${JSON.stringify(tecla)} ${si ? 'es' : 'no es'} Escape`, () => assert.equal(esEscape(tecla), si));
}

for (const [antes, ahora, si] of [[1000, 1000, true], [1000, 1600, true], [1000, 1601, false], [-Infinity, 0, false], [0, 1_700_000_000_000, false]]) {
  test(`de ${antes} a ${ahora} ${si ? 'van seguidos' : 'no van seguidos'}`, () => assert.equal(seguidos(antes, ahora), si));
}

for (const [texto, adjuntos, mensaje] of [
  ['hola', [], 'hola'],
  ['  hola \n ', [], '  hola'],
  ['uno\n\ndos', [], 'uno\n\ndos'],
  ['', [], ''],
  [' \n\t', [], ''],
  ['mira', [FOTO, NOTAS], 'mira\n/u/uploads/3-foto.PNG\n/u/uploads/4-notas.pdf'],
  ['  ', [FOTO], '/u/uploads/3-foto.PNG'],
]) {
  test(`${JSON.stringify(texto)} con ${adjuntos.length} adjuntos manda ${JSON.stringify(mensaje)}`, () => assert.equal(mensajeDe(texto, adjuntos), mensaje));
}

for (const [mensaje, apagada, ocupada, botones] of [
  ['hola', false, false, [false, false, true]],
  ['', false, false, [true, false, true]],
  ['', false, true, [true, true, false]],
  ['hola', false, true, [false, false, false]],
  ['hola', true, false, [true, false, true]],
]) {
  test(`con ${JSON.stringify(mensaje)}, ${apagada ? 'apagada' : 'encendida'} y ${ocupada ? 'ocupada' : 'libre'}, los botones son ${botones}`, () => {
    const { enviarApagado, enviarOculto, detenerOculto } = botonesDe({ mensaje, apagada, ocupada });
    assert.deepEqual([enviarApagado, enviarOculto, detenerOculto], botones);
  });
}

for (const [nombre, extension] of [['1-foto.png', 'PNG'], ['a.b.xlsx', 'XLSX'], ['a.extension', 'EXTEN'], ['a.', ''], ['sin', 'SIN'], ['', '']]) {
  test(`la extensión de «${nombre}» es «${extension}»`, () => assert.equal(extensionDe(nombre), extension));
}

for (const [nombre, limpio] of [['1-foto.png', 'foto.png'], ['12-3-a.png', '3-a.png'], ['foto.png', 'foto.png'], ['-foto', '-foto'], ['foto1-b.png', 'foto1-b.png'], ['', '']]) {
  test(`«${nombre}» sin su turno es «${limpio}»`, () => assert.equal(sinTurno(nombre), limpio));
}
