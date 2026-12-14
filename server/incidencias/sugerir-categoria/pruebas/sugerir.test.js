import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { sugerir, unaALaVez } from '../ayudantes.js';
import { CON_DIAGNOSTICO } from './constantes.js';

const preguntaQueContesta = (respuesta) => {
  const preguntas = [];
  const preguntar = async (texto) => {
    preguntas.push(texto);
    return respuesta;
  };
  return { preguntar, preguntas };
};

test('con el diagnóstico, pregunta a la IA con la lista de su ticket sin NO ANALIZADA y da lo que propone', async () => {
  const ia = preguntaQueContesta('BBDD\nCae el DB2.');
  assert.deepEqual(await sugerir(issue('INC1', { worklog: CON_DIAGNOSTICO }), [], ia.preguntar), { category: 'BBDD', reason: 'Cae el DB2.' });
  assert.deepEqual([ia.preguntas.length, /- BBDD:/.test(ia.preguntas[0]), /NO ANALIZADA/.test(ia.preguntas[0]), /- USUARIOS/.test(ia.preguntas[0]), /Diagnóstico: <dato>Se cayó el DB2<\/dato>/.test(ia.preguntas[0])], [1, true, false, false, true]);
});

test('a una petición le pregunta con las de petición; con solo la resolución, del equipo, también pregunta', async () => {
  const ia = preguntaQueContesta('USUARIOS\nAlta de usuario.');
  const resolucion = { ...DEL_EQUIPO, tag: 'RESOLUCION', body: 'Se da de alta al usuario' };
  assert.deepEqual(await sugerir(issue('INC1', { service: 'USER_SERVICE_REQUEST' }), [resolucion], ia.preguntar), { category: 'USUARIOS', reason: 'Alta de usuario.' });
  assert.deepEqual([/- USUARIOS:/.test(ia.preguntas[0]), /- BBDD/.test(ia.preguntas[0]), /Resolución: <dato>Se da de alta al usuario<\/dato>/.test(ia.preguntas[0])], [true, false, true]);
});

test('sin diagnóstico ni resolución no pregunta: no hay en qué basarse', async () => {
  const ia = preguntaQueContesta('BBDD');
  assert.deepEqual(await sugerir(issue('INC1', { worklog: [{ at: '2026-10-28 10:00', who: 'ANA', text: '[ANALISIS] Nada' }] }), [{ ...DEL_EQUIPO, visibility: 'private' }], ia.preguntar), { category: null, reason: 'Sin diagnóstico ni resolución, no hay en qué basarse.' });
  assert.equal(ia.preguntas.length, 0);
});

test('si no se puede preguntar a la IA, no hay propuesta y se dice', async () => {
  assert.deepEqual(await sugerir(issue('INC1', { worklog: CON_DIAGNOSTICO }), [], async () => { throw new Error('Copilot no ha respondido.'); }), { category: null, reason: 'No se ha podido preguntar a la IA.' });
});

test('una a la vez por clave: mientras va, se da la misma; al acabar, se puede volver a pedir', async () => {
  const enCurso = new Map();
  let veces = 0;
  const hacer = async () => {
    veces += 1;
    return veces;
  };
  const [una, otra, ajena] = [unaALaVez(enCurso, 'a', hacer), unaALaVez(enCurso, 'a', hacer), unaALaVez(enCurso, 'b', hacer)];
  assert.deepEqual([una === otra, await una, await otra, await ajena], [true, 1, 1, 2]);
  assert.equal(await unaALaVez(enCurso, 'a', hacer), 3);
  assert.equal(enCurso.size, 0);
});

test('si falla, también deja de ir y se puede volver a pedir', async () => {
  const enCurso = new Map();
  await assert.rejects(unaALaVez(enCurso, 'a', async () => { throw new Error('x'); }), { message: 'x' });
  assert.equal(enCurso.size, 0);
});
