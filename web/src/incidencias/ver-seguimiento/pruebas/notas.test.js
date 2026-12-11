import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuantasNotas, entradasDe, etiquetaDe, llamadaDe, primeraFrase, puedeEditar, tieneMas } from '../ayudantes-notas.js';
import { PLAZO_PARA_EDITAR_MS } from '../constantes.js';
import { notaDeHace } from './ayudantes-puras.js';
import { AHORA, TIMELINE, WORKLOG } from './constantes.js';

test('la etiqueta se dice por su nombre, sin mirar tildes, mayúsculas ni espacios; las solo de lectura también; una que no se conoce, tal cual', () => {
  assert.deepEqual(['ANALISIS', ' análisis ', 'situación   inicial', 'CALLOK', 'callko', 'MAJOR INCIDENT', 'Resolution', 'reap', 'TOOLS', ' Otra cosa '].map(etiquetaDe), ['Análisis', 'Análisis', 'Situación inicial', 'Llamada atendida', 'Llamada sin respuesta', 'Incidente mayor', 'Resolución', 'Reapertura', 'Herramientas', 'Otra cosa']);
});

test('las que deja solo SIA se leen con su nombre, y ACT es «Actualización»', () => {
  assert.deepEqual(['RECURRENCIA', 'antecedentes', 'ESCALADO', 'actualizar  escalado', 'NUEVO ESCALADO', 'Resolución', 'ACT', 'SERVREST'].map(etiquetaDe), ['Recurrencia', 'Antecedentes', 'Escalado', 'Actualizar escalado', 'Nuevo escalado', 'Resolución', 'Actualización', 'Servicio restablecido']);
});

test('una carta al centro plegada se resume por lo que dice, no por su saludo', () => {
  assert.deepEqual(['Hola,\n\nTe escribimos por la PDA. Ya va.\n\nUn saludo', 'Hola,\nGracias', 'Hola, te escribimos.\nAdiós', 'Hola,', 'Un saludo muy largo de verdad,\nTexto', '  Bonjour, \n Merci. '].map(primeraFrase), ['Te escribimos por la PDA…', 'Gracias', 'Hola, te escribimos…', 'Hola,', 'Un saludo muy largo de verdad…', 'Merci.']);
  assert.deepEqual(['Hola,\nGracias', 'Hola,'].map(tieneMas), [true, false]);
});

test('la primera frase llega hasta su punto o hasta el fin de la línea; si sigue algo, acaba en «…» sin su puntuación', () => {
  assert.deepEqual(['  Hola. Adiós.  ', 'Una línea\notra', 'Sola.', 'Sin punto', '¿Va? Sí', 'Espera: 3.5 kg. Más', 'Fin!  ', ''].map(primeraFrase), ['Hola…', 'Una línea…', 'Sola.', 'Sin punto', '¿Va…', 'Espera: 3.5 kg…', 'Fin!', '']);
  assert.deepEqual(['Hola. Adiós', 'Sola.', ' Sola. ', 'a\nb', ''].map(tieneMas), [true, false, false, true, false]);
});

test('la conversación junta las notas de Remedy, con su etiqueta separada, y lo de SIA (notas y movimientos), de lo más antiguo a lo más reciente', () => {
  const timeline = [...TIMELINE, { type: 'transferred', at: '2026-12-01 10:30', by: 'Ana', to: 'Eva', from: null, text: 'Lo lleva ella.' }];
  assert.deepEqual(entradasDe(WORKLOG, timeline), [
    { key: 'm0', kind: 'move', type: 'claimed', at: '2026-12-01 09:00', by: 'Ana', from: null, to: null, text: null },
    { key: 'r0', kind: 'note', src: 'remedy', at: '2026-12-01 10:00', by: 'LOLA PEREZ', visibility: null, tag: 'ANALISIS', text: 'La cola se para. Al leer un bulto.' },
    { key: 'm2', kind: 'move', type: 'transferred', at: '2026-12-01 10:30', by: 'Ana', from: null, to: 'Eva', text: 'Lo lleva ella.' },
    { key: 'r1', kind: 'note', src: 'remedy', at: '2026-12-01 11:00', by: 'LOLA PEREZ', visibility: null, tag: 'CALLKO', text: '' },
    { key: 'n7', kind: 'note', src: 'sia', at: '2026-12-02 10:00', by: 'Ana', byId: 'u1', id: 7, text: 'Revisado. Sigue igual.', tag: 'INF', visibility: 'internal', edited: null },
  ]);
  assert.equal(cuantasNotas(entradasDe(WORKLOG, timeline)), 3);
});

test('sin etiqueta delante (de 2 a 40 caracteres entre corchetes), la nota de Remedy va entera y sin espacios a los lados; a la misma hora, en el orden en que llegan; una hora que no vale, primero; sin notas de Remedy, solo lo de SIA', () => {
  const worklog = [{ at: '2026-12-01 10:00', who: 'A', text: '  Sin [etiqueta]  ' }, { at: '2026-12-01 10:00', who: 'B', text: '[X] corta' }, { at: 'nunca', who: 'C', text: '[  ok  ]  dos' }];
  assert.deepEqual(entradasDe(worklog, []).map(({ by, tag, text }) => [by, tag, text]), [['C', 'OK', 'dos'], ['A', null, 'Sin [etiqueta]'], ['B', null, '[X] corta']]);
  assert.deepEqual(entradasDe(null, TIMELINE).map(({ key }) => key), ['m0', 'n7']);
  assert.deepEqual([cuantasNotas([]), cuantasNotas(entradasDe(null, TIMELINE.slice(0, 1)))], [0, 0]);
});

test('una llamada es una nota con etiqueta de llamada: si se atendió, su teléfono y lo que se dijo; una nota sin ella, no', () => {
  assert.deepEqual(llamadaDe({ kind: 'note', tag: 'CALLOK', text: ' +34 600 111 222   Dicen que ya va ' }), { atendida: true, telefono: '+34 600 111 222', dicho: 'Dicen que ya va' });
  assert.deepEqual(llamadaDe({ kind: 'note', tag: 'CALLKO', text: ' No cogen ' }), { atendida: false, telefono: undefined, dicho: 'No cogen' });
  assert.deepEqual(llamadaDe({ kind: 'note', tag: 'CALLOK', text: '600111222abc' }), { atendida: true, telefono: undefined, dicho: '600111222abc' });
  assert.deepEqual([llamadaDe({ kind: 'note', tag: 'ANALISIS', text: '600111222 x' }), llamadaDe({ kind: 'note', tag: null, text: 'x' })], [null, null]);
});

test('se puede editar la nota propia de SIA durante las 24 horas siguientes a escribirla; la de otro o la de Remedy, no', () => {
  assert.deepEqual([notaDeHace(AHORA, 1), notaDeHace(AHORA, 24), notaDeHace(AHORA, 24.02), notaDeHace(AHORA, 1, { byId: 'u2' }), notaDeHace(AHORA, 1, { src: 'remedy' })].map((e) => puedeEditar(e, 'u1', AHORA)), [true, true, false, false, false]);
  assert.equal(PLAZO_PARA_EDITAR_MS, 86400000);
});
