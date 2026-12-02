import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeLaLista, dentro, filtrar, ordenDe, ordenDeBuscar, problemaDeLaDescripcion, recienAbierta } from '../ayudantes-reglas.js';
import { FALTA, LARGA, ORDEN_JIRA, SIN_CHAT, SIN_SKILLS, SKILLS } from './constantes.js';

for (const [texto, ids] of [
  ['', ['knowledge-add', 'jira-access', 'faq']],
  ['   ', ['knowledge-add', 'jira-access', 'faq']],
  ['NUTRIR', ['knowledge-add']],
  ['peticion', ['jira-access']],
  ['PETICIÓN', ['jira-access']],
  ['jira-acc', ['jira-access']],
  ['  data ', ['knowledge-add']],
  ['entradas', ['knowledge-add']],
  ['nada', []],
  ['😀', []],
]) {
  test(`casan por etiqueta, descripción, id o categoría, sin acentos ni mayúsculas: ${JSON.stringify(texto)}`, () => {
    assert.deepEqual(filtrar(SKILLS, texto).map(({ id }) => id), ids);
  });
}

test('sin skills no casa ninguna', () => {
  assert.deepEqual(filtrar([], 'x'), []);
});

for (const [indice, cuantas, queda] of [[0, 3, 0], [2, 3, 2], [3, 3, 2], [9, 3, 2], [-1, 3, 0], [-9, 1, 0], [0, 0, 0], [3, 0, 0]]) {
  test(`la fila elegida se queda dentro de la lista: ${indice} de ${cuantas}`, () => {
    assert.equal(dentro(indice, cuantas), queda);
  });
}

test('la orden de una skill', () => {
  assert.equal(ordenDe('jira-access'), ORDEN_JIRA);
});

for (const [descripcion, escrita] of [['  busca "esto" y \'eso\' ', 'busca "esto" y \'eso\''], ['😀 ñ', '😀 ñ'], ['$& <b>', '$& <b>'], ['x', 'x']]) {
  test(`la orden de buscar lleva la descripción tal como se escribió, sin espacios alrededor: ${JSON.stringify(descripcion)}`, () => {
    assert.equal(ordenDeBuscar(descripcion), `Ejecuta la skill skill-finder: lee skills/skill-finder/SKILL.md y sigue sus instrucciones. El usuario busca esta funcionalidad: ${escrita}`);
  });
}

for (const [estado, esperado] of [
  [{ hayChat: false, skills: SKILLS, casan: SKILLS, texto: '' }, SIN_CHAT],
  [{ hayChat: false, skills: [], casan: [], texto: 'x' }, SIN_CHAT],
  [{ hayChat: true, skills: [], casan: [], texto: 'x' }, SIN_SKILLS],
  [{ hayChat: true, skills: SKILLS, casan: [], texto: ' nada <b> ' }, 'Sin resultados para «nada <b>»'],
  [{ hayChat: true, skills: SKILLS, casan: SKILLS, texto: 'x' }, ''],
]) {
  test(`el aviso de la lista: ${esperado || 'ninguno'}, con ${estado.skills.length} skills`, () => {
    assert.equal(avisoDeLaLista(estado), esperado);
  });
}

for (const [descripcion, problema] of [['x', ''], ['a'.repeat(2000), ''], ['😀'.repeat(2000), ''], [`  ${'a'.repeat(2000)}  `, ''], ['a'.repeat(2001), LARGA], ['', FALTA], [' \n\t ', FALTA]]) {
  test(`describir lo que se busca: ${JSON.stringify(descripcion).slice(0, 20)} (${descripcion.length}) → ${problema || 'vale'}`, () => {
    assert.equal(problemaDeLaDescripcion({ descripcion, hayChat: true }), problema);
  });
}

for (const descripcion of ['x', '']) {
  test(`sin chat, eso es lo que se dice antes que nada: ${JSON.stringify(descripcion)}`, () => {
    assert.equal(problemaDeLaDescripcion({ descripcion, hayChat: false }), SIN_CHAT);
  });
}

for (const [abiertaEn, ahora, recien] of [[1000, 1000, true], [1000, 1499, true], [1000, 1500, false], [1000, 9000, false], [0, 1000, false]]) {
  test(`recién abierta, medio segundo: de ${abiertaEn} a ${ahora}, ${recien}`, () => {
    assert.equal(recienAbierta(abiertaEn, ahora), recien);
  });
}
