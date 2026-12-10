import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeResuelta, estaBloqueado, mensajeDelInforme, respuestaDe, preguntaDelGrupo } from '../ayudantes-cierre.js';
import { COMPROBADO } from './constantes.js';

test('no se puede resolver si faltan notas del método', () => {
  assert.deepEqual([estaBloqueado(COMPROBADO), estaBloqueado({ ...COMPROBADO, missing: ['Análisis'] })], [false, true]);
});

test('lo escrito en una pregunta, para el mensaje al centro: sin fichas de imagen ni espacios al final de cada línea', () => {
  assert.deepEqual([respuestaDe(' Se paró [imagen1] la cola [imagen12]  \nya va\t\n'), respuestaDe('')], ['Se paró  la cola\nya va', '']);
});

test('el mensaje del informe: sin más de una línea en blanco seguida', () => {
  assert.equal(mensajeDelInforme('\nHola,\n\n\n\nQué ha ocurrido\nAlgo\n\n'), 'Hola,\n\nQué ha ocurrido\nAlgo');
});

test('al acabar: el aviso del bridge, o que está resuelta en Remedy o, sin él, en SIA', () => {
  assert.deepEqual([avisoDeResuelta({ resolved: true, warning: 'ojo' }), avisoDeResuelta({ resolved: true }), avisoDeResuelta({ resolved: false })], [
    'ojo', 'Resuelta en Remedy (acción adicional innecesaria), con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública).', 'Resuelta, con la nota [RESOLUCION] y el mensaje de resolución al centro (nota pública). Sin Remedy conectado, se queda en SIA.',
  ]);
});

test('el mensaje del informe, sin los espacios a los lados de cada línea', () => {
  assert.equal(mensajeDelInforme('  Hola,  \n\t Ya está\t'), 'Hola,\nYa está');
});

test('tres saltos seguidos también son una sola línea en blanco', () => {
  assert.equal(mensajeDelInforme('a\n\n\nb'), 'a\n\nb');
});

test('la pregunta de seguir con el grupo: cuántas más dependen del escalado y cuáles, en su orden, escapadas', () => {
  const una = preguntaDelGrupo({ key: 'ERA-1', issues: [{ id: 'INC2', text: 'PDA <sin> red' }] });
  assert.deepEqual([una.title, una.okLabel, una.cancelLabel, una.centered], ['¿Seguir resolviendo el grupo?', 'Ir a la siguiente', 'No, volver a la mesa', true]);
  assert.equal(una.bodyHTML, '<p class="iss-dlg-p">Hay 1 incidencia más que depende del mismo escalado, <b>ERA-1</b>, ya resuelto.</p>\n  <ol class="rv-grupo"><li><span class="rv-grupo-id">INC2</span> PDA &lt;sin&gt; red</li></ol>');
  const dos = preguntaDelGrupo({ key: 'ERA<1>', issues: [{ id: 'INC2', text: 'a' }, { id: 'INC<3>', text: 'b' }] });
  assert.match(dos.bodyHTML, /Hay 2 incidencias más que dependen del mismo escalado, <b>ERA&lt;1&gt;<\/b>/);
  assert.match(dos.bodyHTML, /<li><span class="rv-grupo-id">INC2<\/span> a<\/li><li><span class="rv-grupo-id">INC&lt;3&gt;<\/span> b<\/li>/);
});
