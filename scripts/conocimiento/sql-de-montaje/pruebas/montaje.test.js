import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sqlDeMontaje } from '../montaje.js';
import { CABECERA, CLAVES_QUE_NO_VALEN, CLAVES_QUE_VALEN, DEMO, ESQUEMA, SQL_DE_DEMO } from './constantes.js';

test('el SQL lleva la clave en todas sus marcas y las skills antes del aviso final', () => {
  assert.equal(sqlDeMontaje(['CLAVE'], ESQUEMA, [DEMO]), `check ('CLAVE');\ninsert ('CLAVE');\n${CABECERA}${SQL_DE_DEMO}\nnotify pgrst, 'reload schema';\n`);
});

test('sin skills lleva solo su cabecera', () => {
  assert.equal(sqlDeMontaje(['CLAVE'], ESQUEMA, []), `check ('CLAVE');\ninsert ('CLAVE');\n${CABECERA}\nnotify pgrst, 'reload schema';\n`);
});

test('con el aviso repetido, las skills van una sola vez', () => {
  assert.equal(sqlDeMontaje(['CLAVE'], `${ESQUEMA}${ESQUEMA}`, [DEMO]).split(SQL_DE_DEMO).length, 2);
});

test('un esquema vacío se queda vacío', () => {
  assert.equal(sqlDeMontaje(['CLAVE'], '', [DEMO]), '');
});

test('un texto con «$&» en una skill va tal cual', () => {
  assert.ok(sqlDeMontaje(['CLAVE'], ESQUEMA, [{ id: 'demo', ficheros: [{ path: 'SKILL.md', content: 'a$&b' }] }]).includes('$sia_sql$a$&b$sia_sql$'));
});

for (const clave of CLAVES_QUE_VALEN) {
  test(`la clave ${JSON.stringify(clave.slice(0, 20))} (${clave.length}) vale`, () => {
    assert.ok(sqlDeMontaje([clave], ESQUEMA, []).startsWith(`check ('${clave}');`));
  });
}

for (const argumentos of CLAVES_QUE_NO_VALEN) {
  test(`${JSON.stringify(argumentos).slice(0, 20)} (${argumentos.join(' ').length}) no vale`, () => {
    assert.throws(() => sqlDeMontaje(argumentos, ESQUEMA, []), /^Error: la clave de dueño no vale: de 1 a 1000 letras/);
  });
}

for (const argumentos of [[], [''], ['   ']]) {
  test(`${JSON.stringify(argumentos)}: falta la clave`, () => {
    assert.throws(() => sqlDeMontaje(argumentos, ESQUEMA, []), /^Error: falta la clave de dueño\. Uso: node scripts\/conocimiento\/sql-de-montaje\/sql-de-montaje\.js <clave-de-dueño>$/);
  });
}
