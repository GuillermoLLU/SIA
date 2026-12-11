import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDe, etiquetasDeLaBarra, nombreDeEtiqueta, notaNueva } from '../ayudantes-reglas.js';
import { ETIQUETAS_DEL_METODO, QUIEN_LA_VE } from '../../compartido/constantes.js';
import { AVISO, FALTA_LA_NOTA, VISIBILIDADES } from '../constantes.js';

test('cada etiqueta del método se dice por su nombre, y su código es como lo admite la base', () => {
  assert.deepEqual(ETIQUETAS_DEL_METODO.map(({ code }) => [code, nombreDeEtiqueta(code)]), [
    ['SITUACION INICIAL', 'Situación inicial'], ['MAJOR INCIDENT', 'Incidente mayor'], ['ANALISIS', 'Análisis'], ['DIAGNOSTICO', 'Diagnóstico'], ['ACT', 'Actualización'],
    ['INF', 'Información'], ['SERVREST', 'Servicio restablecido'],
  ]);
  assert.ok(ETIQUETAS_DEL_METODO.every(({ code }) => /^[A-Z][A-Z ]{1,29}$/.test(code)));
});

test('la nota nueva lleva el texto sin espacios a los lados, quién la verá y la etiqueta, o ninguna', () => {
  assert.deepEqual(notaNueva({ texto: '  Hola \n', visibilidad: 'public', etiqueta: 'ANALISIS' }), { body: 'Hola', visibility: 'public', tag: 'ANALISIS' });
  assert.deepEqual(notaNueva({ texto: 'Hola', visibilidad: 'internal', etiqueta: '' }), { body: 'Hola', visibility: 'internal', tag: null });
});

test('quién la ve, en el orden del menú, con su nombre y para quién es; los avisos', () => {
  assert.deepEqual(VISIBILIDADES.map((v) => [v, QUIEN_LA_VE[v].nombre, QUIEN_LA_VE[v].para]), [['private', 'Privada', 'Solo tú'], ['internal', 'Interna', 'El equipo'], ['public', 'Pública', 'También el centro']]);
  assert.deepEqual([FALTA_LA_NOTA, AVISO], ['Falta: la nota.', 'Nota añadida.']);
});

test('las de la barra: incidente mayor y servicio restablecido, solo en una crítica', () => {
  assert.deepEqual(etiquetasDeLaBarra(false).map(({ code }) => code), ['SITUACION INICIAL', 'ANALISIS', 'DIAGNOSTICO', 'ACT', 'INF']);
  assert.deepEqual(etiquetasDeLaBarra(true), ETIQUETAS_DEL_METODO);
});

test('lo que dice al anotar: el aviso del bridge, que pasó a En curso, que llegó a Remedy o que se añadió', () => assert.deepEqual(
  [avisoDe({ warning: 'Ojo', started: true, remedy: true }), avisoDe({ started: true, remedy: true }), avisoDe({ remedy: true }), avisoDe({ remedy: false })],
  ['Ojo', 'Nota añadida en Remedy: la incidencia pasa a En curso.', 'Nota añadida, también en Remedy.', 'Nota añadida.'],
));
