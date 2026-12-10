import { test } from 'node:test';
import assert from 'node:assert/strict';
import { esfuerzoALaVista, esfuerzoQueVa, esfuerzosDe, modeloALaVista, nombreDelModelo, opcionesDelEsfuerzo, opcionesDelModelo } from '../ayudantes-reglas.js';
import { CON_UNO_SIN, DE_UNO, DE_VARIOS, META, REPETIDO, VACIA } from './constantes.js';

for (const [meta, nombre] of [[META, 'GPT <Sol>'], [{ ...META, model: 'auto' }, 'Auto'], [{ ...META, model: 'otro' }, ''], [REPETIDO, 'GPT <Sol>'], [VACIA, '']]) {
  test(`el modelo ${meta.model} se llama «${nombre}»`, () => assert.equal(nombreDelModelo(meta), nombre));
}

for (const [modelVia, texto] of [[null, 'GPT <Sol>'], ['', 'GPT <Sol>'], ['GPT <Sol>', 'GPT <Sol>'], ['sol', 'GPT <Sol>'], ['Luna', 'GPT <Sol> · Luna']]) {
  test(`contestando ${JSON.stringify(modelVia)} se ve «${texto}»`, () => assert.equal(modeloALaVista({ ...META, modelVia }), texto));
}

for (const [effort, texto] of [['minimal', 'Mínimo'], ['low', 'Bajo'], ['medium', 'Medio'], ['high', 'Alto'], ['xhigh', 'Muy alto'], ['max', 'Máximo'], ['raro', 'raro'], [null, 'De serie']]) {
  test(`el esfuerzo ${effort} se ve «${texto}»`, () => assert.equal(esfuerzoALaVista({ effort }), texto));
}

for (const [meta, esfuerzos] of [
  [META, [['low', 'Bajo', 'rápido, directo'], ['medium', 'Medio', 'el de serie'], ['raro', 'raro', '']]],
  [{ ...META, model: 'auto' }, []],
  [VACIA, []],
]) {
  test(`los esfuerzos de ${meta.model} son ${esfuerzos.length}`, () => assert.deepEqual(esfuerzosDe(meta).map(({ id, etiqueta, pista }) => [id, etiqueta, pista]), esfuerzos));
}

for (const [cuales, meta, grupos] of [
  ['sin decir proveedor', META, [['', ['/model auto', '/model sol']]]],
  ['de uno', DE_UNO, [['', ['/model auto']]]],
  ['de varios', DE_VARIOS, [['GitHub Copilot', ['/model auto', '/model sol']], ['Acme <i>', ['/model llama']]]],
  ['de uno y sin decir', CON_UNO_SIN, [['', ['/model auto']], ['Acme <i>', ['/model sol']]]],
  ['ninguno', VACIA, []],
]) {
  test(`los modelos ${cuales} van en ${grupos.length} grupos`, () => assert.deepEqual(opcionesDelModelo(meta).map(({ etiqueta, opciones }) => [etiqueta, opciones.map(({ orden }) => orden)]), grupos));
}

test('el menú del modelo los da todos, con el que va elegido y lo que se le dice al chat', () => {
  assert.deepEqual(opcionesDelModelo(META), [{ etiqueta: '', opciones: [{ etiqueta: 'Auto', pista: 'elige Copilot por ti', elegida: false, orden: '/model auto' }, { etiqueta: 'GPT <Sol>', pista: '×3 <i>', elegida: true, orden: '/model sol' }] }]);
});

test('el menú del modelo marca solo el que va', () => assert.deepEqual(opcionesDelModelo({ ...META, model: 'auto' })[0].opciones.map(({ elegida }) => elegida), [true, false]));

test('el menú del esfuerzo da los del modelo, con el que va elegido y lo que se le dice al chat', () => {
  assert.deepEqual(opcionesDelEsfuerzo({ ...META, effort: 'medium' }), [{ etiqueta: '', opciones: [{ etiqueta: 'Bajo', pista: 'rápido, directo', elegida: false, orden: '/effort low' }, { etiqueta: 'Medio', pista: 'el de serie', elegida: true, orden: '/effort medium' }, { etiqueta: 'raro', pista: '', elegida: false, orden: '/effort raro' }] }]);
});

for (const [effort, texto] of [['low', 'low'], ['raro', 'raro'], [null, 'de serie']]) {
  test(`con esfuerzo ${effort}, en la cabecera dice «${texto}»`, () => assert.equal(esfuerzoQueVa({ effort }), texto));
}
