import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuerpoDelEnlace, encoger, inicial, kbDe, miniMarkdown, nombreDelProyecto } from '../ayudantes-reglas.js';
import { PROYECTOS } from './constantes.js';

test('el nombre del proyecto de un enlace; si no es de los que se ven, «Sin conocimiento»', () => {
  assert.deepEqual([nombreDelProyecto(PROYECTOS, 2), nombreDelProyecto(PROYECTOS, 9)], ['SISU', 'Sin conocimiento']);
});

test('la inicial es el primer carácter que se ve, entero aunque sea un emoji, en mayúscula y sin espacios delante', () => {
  assert.deepEqual(['jira', '  portal', '😀 Portal', '👩‍💻 Dev', 'éxito'].map(inicial), ['J', 'P', '😀', '👩‍💻', 'É']);
});

test('las notas en Markdown mínimo: escapa antes de reconocer; títulos, código, negrita, listas y párrafos', () => {
  assert.equal(miniMarkdown('<b>x</b>'), '&lt;b&gt;x&lt;/b&gt;');
  assert.equal(miniMarkdown('# Un título\n## Otro más\n### Y otro'), '<h3>Un título</h3><br><h3>Otro más</h3><br><h4>Y otro</h4>');
  assert.equal(miniMarkdown('a # b\na ## b\na ### b'), 'a # b<br>a ## b<br>a ### b');
  assert.equal(miniMarkdown('usa `a<b` y **n**'), 'usa <code>a&lt;b</code> y <strong>n</strong>');
  assert.equal(miniMarkdown('- uno\n  * dos\nx- tres'), '<ul><li>uno</li><br><li>dos</li></ul><br>x- tres');
  assert.equal(miniMarkdown('p1\n\n\np2'), 'p1</p><p>p2');
  assert.equal(miniMarkdown(null), '');
});

test('lo que se manda: el proyecto como número, título y URL sin espacios alrededor, y la imagen y las notas solo si las hay', () => {
  assert.deepEqual(cuerpoDelEnlace({ proyecto: '2', titulo: ' Jira ', url: ' https://j ', imagen: null, notas: '  ' }), { project_id: 2, title: 'Jira', url: 'https://j', image: null, notes: null });
  assert.deepEqual(cuerpoDelEnlace({ proyecto: '1', titulo: 'J', url: 'https://j', imagen: 'data:x', notas: ' ojo ' }), { project_id: 1, title: 'J', url: 'https://j', image: 'data:x', notes: 'ojo' });
});

test('la imagen se encoge con el lado mayor a 256 y nunca se agranda; su peso en KB', () => {
  assert.deepEqual([encoger(1024, 512), encoger(100, 50), encoger(1, 2000), encoger(256, 256)], [{ ancho: 256, alto: 128 }, { ancho: 100, alto: 50 }, { ancho: 1, alto: 256 }, { ancho: 256, alto: 256 }]);
  assert.equal(kbDe('x'.repeat(4096)), 3);
});
