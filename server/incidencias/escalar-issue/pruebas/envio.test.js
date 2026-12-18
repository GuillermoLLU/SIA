import { test } from 'node:test';
import assert from 'node:assert/strict';
import { issue } from '../../compartido/pruebas/ayudantes.js';
import { comprobarEnvio, comprobarEscalado, comprobarNotas, comprobarUnir } from '../ayudantes.js';
import { camposDeEscalar } from '../ayudantes-campos.js';
import { DEL_EQUIPO } from '../../compartido/pruebas/constantes.js';
import { ESCALADO, HASTA_EL_ANALISIS } from './constantes.js';

test('con las notas y lo que no puede faltar, se escala o se une', () => {
  assert.equal(comprobarEnvio(issue('INC1', { worklog: HASTA_EL_ANALISIS }), [], camposDeEscalar(ESCALADO)), undefined);
  assert.equal(comprobarEnvio(issue('INC1', { worklog: HASTA_EL_ANALISIS }), [], camposDeEscalar({ mode: 'link', linked: 'other', linkedOther: 'ERA-4170', comment: 'Nueva incidencia' })), undefined);
});

test('sin las notas no se escala ni se une', () => {
  assert.throws(() => comprobarNotas(issue('INC1'), []), { status: 409, message: 'Para escalar faltan las notas: Situación inicial, Recurrencia, Antecedentes, Análisis.' });
  assert.throws(() => comprobarEnvio(issue('INC1', { priority: 'CRITICAL', worklog: HASTA_EL_ANALISIS }), [], camposDeEscalar({ mode: 'link', linked: 'SISUPAC-9211', comment: 'x' })), { status: 409, message: 'Para escalar faltan las notas: ¿Es mayor incidente?.' });
});

for (const [campos, error] of [
  [{ mode: 'link', linked: 'ERA-4170' }, 'Falta: el comentario para el ticket.'],
  [{ mode: 'link', linked: 'ERA-4170', comment: '  ' }, 'Falta: el comentario para el ticket.'],
  [{ mode: 'link', linked: 'other', comment: 'x' }, 'Falta: el ticket al que unirla.'],
  [{ mode: 'link', linked: ' ', linkedOther: 'ERA-1', comment: 'x' }, 'Falta: el ticket al que unirla.'],
]) {
  test(`unir ${JSON.stringify(campos)}: ${error}`, () => assert.throws(() => comprobarUnir(camposDeEscalar(campos)), { status: 400, message: error }));
}

for (const [campos, error] of [
  [{ reason: 'x' }, 'Falta: a qué equipo se escala.'],
  [{ dest: '  ', reason: 'x' }, 'Falta: a qué equipo se escala.'],
  [{ dest: 'other', reason: 'x' }, 'Falta: a qué equipo se escala.'],
  [{ dest: 'other', destOther: ' ', reason: 'x' }, 'Falta: a qué equipo se escala.'],
  [{ dest: 'era' }, 'Falta: qué pasa.'],
  [{ dest: 'era', reason: ' ' }, 'Falta: qué pasa.'],
]) {
  test(`escalar ${JSON.stringify(campos)}: ${error}`, () => assert.throws(() => comprobarEscalado(camposDeEscalar(campos)), { status: 400, message: error }));
}

test('a otro equipo con su nombre, sí', () => assert.equal(comprobarEscalado(camposDeEscalar({ dest: 'other', destOther: 'Almacén', reason: 'x' })), undefined));

test('con las notas del método escritas en SIA se escala; si son privadas, no', () => {
  const delEquipo = ['SITUACION INICIAL', 'RECURRENCIA', 'ANTECEDENTES', 'ANALISIS'].map((tag) => ({ ...DEL_EQUIPO, tag }));
  assert.equal(comprobarEnvio(issue('INC1'), delEquipo, camposDeEscalar(ESCALADO)), undefined);
  assert.throws(() => comprobarNotas(issue('INC1'), delEquipo.map((nota) => ({ ...nota, visibility: 'private' }))), { status: 409 });
});
