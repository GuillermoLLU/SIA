import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter, skillMeta, safeRelPath, visibleIds } from './skills.js';

test('parseFrontmatter: clave: valor, comillas fuera, también con CRLF; sin frontmatter, nada', () => {
  assert.deepEqual(parseFrontmatter('---\nname: "Jira"\ncategory: data\n---\n# x'), { name: 'Jira', category: 'data' });
  assert.deepEqual(parseFrontmatter('---\r\nname: Jira\r\nenabled: false\r\n---\r\n'), { name: 'Jira', enabled: 'false' });
  assert.deepEqual(parseFrontmatter('---\na: Usa "hola"\nb: "Di" algo\nc: \'x\'\nd: "a" y "b"\ne: "\nf: "a b"\ng: ""\nh: ana\ni: "x\'\nj: \'x"\nk: "it\'s"\nl: \'di "x"\'\nm: "x""\nn: "a\rb"\n---'), { a: 'Usa "hola"', b: '"Di" algo', c: 'x', d: '"a" y "b"', e: '"', f: 'a b', g: '', h: 'ana', i: '"x\'', j: '\'x"', k: 'it\'s', l: 'di "x"', m: '"x""', n: '"a\rb"' });
  assert.deepEqual(parseFrontmatter('---\nsin dos puntos\n: sin clave\n  con : espacios  \npegado:x\n---'), { con: 'espacios', pegado: 'x' });
  assert.deepEqual(parseFrontmatter('# sin cabecera'), {});
  assert.deepEqual(parseFrontmatter(null), {});
});

test('skillMeta: etiqueta, descripción, categoría, versión y si está activa', () => {
  assert.deepEqual(skillMeta('jira', { commandLabel: 'Jira', description: 'd' }), { id: 'jira', label: 'Jira', description: 'd', category: '', version: '1.0.0', enabled: true });
  assert.deepEqual(skillMeta('x', { enabled: 'false', version: '2.0' }), { id: 'x', label: 'x', description: '', category: '', version: '2.0', enabled: false });
});

test('safeRelPath: relativa y dentro de la skill; vacía, raíz o con .. no valen', () => {
  assert.equal(safeRelPath('phases/01.md'), 'phases/01.md');
  assert.equal(safeRelPath('./phases\\01.md'), 'phases/01.md');
  for (const x of ['', '.', '..', '../x', 'a/../../x', '/etc/passwd', 'C:\\x', null]) assert.equal(safeRelPath(x), null, String(x));
});

test('visibleIds: comunes + las de mis proyectos', () => {
  assert.deepEqual([...visibleIds([{ id: 'c', scope: null }, { id: 'p1', scope: 'prj-1' }, { id: 'p2', scope: 'prj-2' }], ['prj-1'])], ['c', 'p1']);
});
