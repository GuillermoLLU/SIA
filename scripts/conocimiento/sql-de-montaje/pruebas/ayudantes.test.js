import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sqlDeSkills } from '../ayudantes.js';
import { APAGADA, CABECERA, DEMO, SQL_DE_DEMO } from './constantes.js';

const conFicha = (content) => ({ id: 'mala', ficheros: [{ path: 'SKILL.md', content }] });

test('una skill: su alta o cambio y sus ficheros de cero', () => {
  assert.equal(sqlDeSkills([DEMO]), `${CABECERA}${SQL_DE_DEMO}`);
});

test('una skill apagada se queda apagada', () => {
  assert.ok(sqlDeSkills([APAGADA]).includes('values ($sia_sql$apagada$sia_sql$, $sia_sql$apagada$sia_sql$, $sia_sql$Lo que hace$sia_sql$, $sia_sql$data$sia_sql$, $sia_sql$1.0.0$sia_sql$, false, null, now())'));
});

test('varias skills van una detrás de otra', () => {
  assert.equal(sqlDeSkills([DEMO, DEMO]), `${CABECERA}${SQL_DE_DEMO}${SQL_DE_DEMO}`);
});

test('una carpeta sin SKILL.md no se sube', () => {
  assert.equal(sqlDeSkills([{ id: 'sin-ficha', ficheros: [{ path: 'phases/SKILL.md', content: 'a' }] }]), CABECERA);
});

test('una carpeta vacía no se sube', () => {
  assert.equal(sqlDeSkills([{ id: 'vacia', ficheros: [] }]), CABECERA);
});

for (const texto of ['rompe $sia_sql$ aquí', '$sia_sql$', 'acaba en $sia_sql']) {
  test(`un texto que cortaría el SQL no se incrusta: ${texto}`, () => {
    assert.throws(() => sqlDeSkills([conFicha(texto)]), { message: 'una skill común contiene «$sia_sql$» y no se puede incrustar en el SQL' });
  });
}

for (const texto of ['$sia', 'sia_sql$', 'sia_sql']) {
  test(`un texto que no corta el SQL va tal cual: ${texto}`, () => {
    assert.ok(sqlDeSkills([conFicha(texto)]).includes(`$sia_sql$${texto}$sia_sql$`));
  });
}
