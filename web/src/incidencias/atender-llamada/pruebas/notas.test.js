import { test } from 'node:test';
import assert from 'node:assert/strict';
import { etiquetaDe, llamadaDe, notasDe, primeraFrase, recientesDe, tieneMas } from '../ayudantes-notas.js';
import { RECIENTES } from '../constantes.js';
import { ISSUE, TIMELINE, WORKLOG } from './constantes.js';

test('la etiqueta se dice por su nombre, sin mirar tildes, mayúsculas ni espacios; una que no se conoce, tal cual', () => {
  assert.deepEqual(['ANALISIS', ' análisis ', 'situación   inicial', 'CALLOK', 'callko', 'MAJOR INCIDENT', 'Resolution', ' Otra cosa '].map(etiquetaDe), ['Análisis', 'Análisis', 'Situación inicial', 'Llamada atendida', 'Llamada sin respuesta', 'Incidente mayor', 'Resolución', 'Otra cosa']);
});

test('la primera frase llega hasta su punto o hasta el fin de la línea; si sigue algo, acaba en «…» sin su puntuación', () => {
  assert.deepEqual([
    primeraFrase('  Hola. Adiós.  '),
    primeraFrase('Una línea\notra'),
    primeraFrase('Sola.'),
    primeraFrase('Sin punto'),
    primeraFrase('¿Va? Sí'),
    primeraFrase('Espera: 3.5 kg. Más'),
    primeraFrase('Fin!  '),
    primeraFrase(''),
  ], ['Hola…', 'Una línea…', 'Sola.', 'Sin punto', '¿Va…', 'Espera: 3.5 kg…', 'Fin!', '']);
});

test('las que deja solo SIA se leen con su nombre, y ACT es «Actualización»', () => {
  assert.deepEqual(['RECURRENCIA', 'antecedentes', 'ESCALADO', 'actualizar  escalado', 'NUEVO ESCALADO', 'Resolución', 'ACT', 'SERVREST'].map(etiquetaDe), ['Recurrencia', 'Antecedentes', 'Escalado', 'Actualizar escalado', 'Nuevo escalado', 'Resolución', 'Actualización', 'Servicio restablecido']);
});

test('una carta al centro plegada se resume por lo que dice, no por su saludo', () => {
  assert.deepEqual(['Hola,\n\nTe escribimos por la PDA. Ya va.\n\nUn saludo', 'Hola,\nGracias', 'Hola, te escribimos.\nAdiós', 'Hola,', 'Un saludo muy largo de verdad,\nTexto', '  Bonjour, \n Merci. '].map(primeraFrase), ['Te escribimos por la PDA…', 'Gracias', 'Hola, te escribimos…', 'Hola,', 'Un saludo muy largo de verdad…', 'Merci.']);
  assert.deepEqual(['Hola,\nGracias', 'Hola,'].map(tieneMas), [true, false]);
});

test('tiene más si después de su primera frase queda algo', () => {
  assert.deepEqual(['Hola. Adiós', 'Sola.', ' Sola. ', 'a\nb', ''].map(tieneMas), [true, false, false, true, false]);
});

test('las notas son las de Remedy, con su etiqueta separada, y las de SIA, sin los movimientos, de la más antigua a la más reciente', () => {
  const timeline = [...TIMELINE, { type: 'note', id: 8, at: '2026-11-30 08:00', by: 'Eva', text: 'Antes', tag: null, visibility: 'private', edited: '2026-11-30 09:00' }, { type: 'transferred', at: '2026-12-01 10:30', by: 'Ana', to: 'Eva', text: 'motivo' }];
  assert.deepEqual(notasDe(WORKLOG, timeline), [
    { key: 'n8', at: '2026-11-30 08:00', by: 'Eva', text: 'Antes', tag: null, visibility: 'private', edited: '2026-11-30 09:00' },
    { key: 'r0', at: '2026-12-01 10:00', by: 'LOLA PEREZ', visibility: null, tag: 'ANALISIS', text: 'La cola se para. Al leer un bulto.' },
    { key: 'r1', at: '2026-12-01 11:00', by: 'LOLA PEREZ', visibility: null, tag: 'CALLKO', text: '' },
    { key: 'n7', at: '2026-12-02 10:00', by: 'Ana', text: '+34 600 111 222 Dicen que ya va', tag: 'CALLOK', visibility: 'internal', edited: undefined },
  ]);
});

test('sin etiqueta delante (de 2 a 40 caracteres entre corchetes), la nota de Remedy va entera y sin espacios a los lados; a la misma hora, en el orden en que llegan; una hora que no vale va primero', () => {
  const worklog = [{ at: '2026-12-01 10:00', who: 'A', text: '  Sin [etiqueta]  ' }, { at: '2026-12-01 10:00', who: 'B', text: '[X] corta' }, { at: 'nunca', who: 'C', text: '[  ok  ]  dos' }];
  assert.deepEqual(notasDe(worklog, []).map(({ by, tag, text }) => [by, tag, text]), [['C', 'OK', 'dos'], ['A', null, 'Sin [etiqueta]'], ['B', null, '[X] corta']]);
});

test('una foto sin notas de Remedy da solo las de SIA', () => {
  assert.deepEqual(notasDe(null, TIMELINE).map(({ key }) => key), ['n7']);
});

test('las recientes son las últimas seis, con cuántas hay en total', () => {
  const worklog = Array.from({ length: 9 }, (_, k) => ({ at: `2026-12-01 1${k}:00`, who: 'A', text: `Nota ${k}` }));
  const { recientes, total } = recientesDe({ ...ISSUE, worklog }, []);
  assert.deepEqual([recientes.map(({ text }) => text), total, RECIENTES], [['Nota 3', 'Nota 4', 'Nota 5', 'Nota 6', 'Nota 7', 'Nota 8'], 9, 6]);
  assert.deepEqual(recientesDe({ ...ISSUE, worklog: WORKLOG.slice(0, 1) }, []), { recientes: notasDe(WORKLOG.slice(0, 1), []), total: 1 });
});

test('una llamada es una nota con etiqueta de llamada: si se atendió, su teléfono y lo que se dijo', () => {
  assert.deepEqual(llamadaDe({ tag: 'CALLOK', text: ' +34 600 111 222   Dicen que ya va ' }), { atendida: true, telefono: '+34 600 111 222', dicho: 'Dicen que ya va' });
  assert.deepEqual(llamadaDe({ tag: 'CALLKO', text: '49890x3' }), { atendida: false, telefono: '49890x3', dicho: '' });
  assert.deepEqual(llamadaDe({ tag: 'CALLKO', text: ' No cogen ' }), { atendida: false, telefono: undefined, dicho: 'No cogen' });
  assert.deepEqual(llamadaDe({ tag: 'CALLOK', text: '600111222abc' }), { atendida: true, telefono: undefined, dicho: '600111222abc' });
  assert.deepEqual([llamadaDe({ tag: 'ANALISIS', text: '600111222 x' }), llamadaDe({ tag: null, text: 'x' }), llamadaDe({ tag: undefined, text: 'x' })], [null, null, null]);
});
