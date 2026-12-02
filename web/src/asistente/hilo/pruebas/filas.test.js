import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filasDe } from '../ayudantes-filas.js';
import { acabo, herramienta } from './ayudantes.js';
import { AVISO, PREGUNTA, PROPUESTA, SIN_PEDIDOS } from './constantes.js';

test('las herramientas seguidas van juntas, cada una con su resultado', () => {
  assert.deepEqual(filasDe([{ kind: 'user', id: 'u1', text: 'mira' }, herramienta('t1'), herramienta('t2'), acabo('t1', 'leído'), { kind: 'text', id: 'm1', text: 'Listo' }, herramienta('t3'), acabo('t3', 'no va', true)], SIN_PEDIDOS), [
    { tipo: 'mio', id: 'u1', texto: 'mira', adjuntos: [], local: false },
    { tipo: 'herramientas', id: 'herramientas:t1', herramientas: [{ resumen: 'Leyó t1', detalle: '{}', resultado: 'leído', fallo: false, hecha: true }, { resumen: 'Leyó t2', detalle: '{}', resultado: '', fallo: false, hecha: false }] },
    { tipo: 'texto', id: 'm1', texto: 'Listo' },
    { tipo: 'herramientas', id: 'herramientas:t3', herramientas: [{ resumen: 'Leyó t3', detalle: '{}', resultado: 'no va', fallo: true, hecha: true }] },
  ]);
});

test('sin piezas no hay filas', () => assert.deepEqual(filasDe([], SIN_PEDIDOS), []));

for (const kind of ['', 'aaa', 'otra', 'toolz', 'zeta']) {
  test(`una pieza «${kind}» no da fila`, () => assert.deepEqual(filasDe([{ kind, id: 'x' }], SIN_PEDIDOS), []));
}

test('lo que no es un resultado no acaba la herramienta de su mismo id', () => {
  assert.equal(filasDe([herramienta('a1'), AVISO], SIN_PEDIDOS)[0].herramientas[0].hecha, false);
});

for (const [texto, dicho, adjuntos] of [
  ['mira\n/Users/g/Application Support/SIA/uploads/1-Captura.png\n/x/uploads/2-doc.pdf', 'mira', ['1-Captura.png', '2-doc.pdf']],
  ['C:\\Users\\g\\uploads\\3-a b.png', '', ['3-a b.png']],
  ['antes\n/u/uploads/1-a.sinextensionconocida\ndespués', 'antes\ndespués', ['1-a.sinextensionconocida']],
  ['a    b\n\tc', 'a    b\n\tc', []],
  ['ve /u/uploads/1-a.png', 've /u/uploads/1-a.png', []],
  ['/u/uploads/a.png', '/u/uploads/a.png', []],
  ['/u/otra/1-a.png', '/u/otra/1-a.png', []],
  ['uploads/1-a.png', 'uploads/1-a.png', []],
  ['/u/uploads/1-a.png/b', '/u/uploads/1-a.png/b', []],
  ['', '', []],
]) {
  test(`de ${JSON.stringify(texto)} salen ${adjuntos.length} adjuntos`, () => assert.deepEqual(filasDe([{ kind: 'user', id: 'u1', text: texto }], SIN_PEDIDOS), [{ tipo: 'mio', id: 'u1', texto: dicho, adjuntos, local: false }]));
}

test('lo recién enviado va marcado', () => assert.equal(filasDe([{ kind: 'user', id: 'local:1', text: 'hola', local: true }], SIN_PEDIDOS)[0].local, true));

test('la pregunta y el plan van cada uno en su fila', () => {
  assert.deepEqual(filasDe([herramienta('t1'), PREGUNTA, herramienta('t2'), PROPUESTA], new Map([['p1', 'p:7']])).slice(1).map((fila) => (fila.tipo === 'herramientas' ? fila.id : fila)), [
    { tipo: 'pregunta', id: 'q1', pregunta: '¿Té?', opciones: ['Sí', 'No'], resultado: '', hecha: false },
    'herramientas:t2',
    { tipo: 'plan', id: 'p1', plan: '# Plan', resultado: '', hecha: false, pedida: true },
  ]);
});

test('la pregunta y el plan llevan lo contestado', () => {
  assert.deepEqual(filasDe([PREGUNTA, PROPUESTA, acabo('q1', '"¿Té?"="Sí"'), acabo('p1', 'Aprobado.')], SIN_PEDIDOS), [
    { tipo: 'pregunta', id: 'q1', pregunta: '¿Té?', opciones: ['Sí', 'No'], resultado: '"¿Té?"="Sí"', hecha: true },
    { tipo: 'plan', id: 'p1', plan: '# Plan', resultado: 'Aprobado.', hecha: true, pedida: false },
  ]);
});

for (const [cual, piezas, estado, viva] of [
  ['solo', [AVISO], 'needed', true],
  ['tras lo enviado', [{ kind: 'user', id: 'u1', text: 'hola' }, AVISO], 'needed', true],
  ['con sesión en el equipo', [AVISO, { kind: 'auth-state', id: 'a1', state: 'logged' }], 'logged', true],
  ['ya con sesión', [AVISO, { kind: 'auth-state', id: 'a1', state: 'logged' }, { kind: 'auth-state', id: 'a1', state: 'ready' }], 'ready', true],
  ['con lo de otro', [AVISO, { kind: 'auth-state', id: 'a2', state: 'ready' }], 'needed', true],
  ['tras escribir', [AVISO, { kind: 'user', id: 'u2', text: 'otra' }], 'needed', false],
  ['con lo enviado sin eco', [AVISO, { kind: 'user', id: 'local:1', text: 'hola', local: true }], 'needed', true],
  ['con respuesta detrás', [AVISO, { kind: 'text', id: 'm1', text: 'hola' }], 'needed', true],
  ['con otra pieza de su mismo id', [AVISO, { kind: 'auth-state', id: 'a1', state: 'ready' }, { kind: 'zeta', id: 'a1', state: 'logged' }, { kind: 'aaa', id: 'a1', state: 'logged' }], 'ready', true],
  ['con uno más nuevo', [AVISO, { ...AVISO, id: 'a2' }], 'needed', false],
]) {
  test(`el aviso ${cual} está ${estado} y ${viva ? 'vivo' : 'pasado'}`, () => {
    const aviso = filasDe(piezas, SIN_PEDIDOS).find(({ id }) => id === 'a1');
    assert.deepEqual(aviso, { tipo: 'sin-sesion', id: 'a1', estado, dicho: 'Not logged in', reenviable: 'hola', viva });
  });
}
