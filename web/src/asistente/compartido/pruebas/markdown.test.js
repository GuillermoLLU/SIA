import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enlace, soloSuTexto } from '../ayudantes-markdown.js';
import { MARKDOWN } from '../markdown.js';

for (const [destino, titulo, html] of [
  ['https://a.b', null, '<a href="https://a.b" target="_blank" rel="noopener noreferrer">web</a>'],
  ['HTTP://A.B', '', '<a href="HTTP://A.B" target="_blank" rel="noopener noreferrer">web</a>'],
  ['mailto:a@b.c', 'el &amp; título', '<a href="mailto:a@b.c" target="_blank" rel="noopener noreferrer" title="el &amp; título">web</a>'],
  ['https://a.b/?a=1&amp;b=2&amp;c=3', null, '<a href="https://a.b/?a=1&amp;b=2&amp;c=3" target="_blank" rel="noopener noreferrer">web</a>'],
  ['https://a.b/?a=1&b="2"', null, '<a href="https://a.b/?a=1&amp;b=&quot;2&quot;" target="_blank" rel="noopener noreferrer">web</a>'],
  ['javascript:alert(1)', null, 'web'],
  ['data:text/html,https://a.b', null, 'web'],
  ['/local', null, 'web'],
  ['', null, 'web'],
]) {
  test(`el enlace a «${destino}» es ${html === 'web' ? 'solo su texto' : 'seguro y se abre fuera'}`, () => assert.equal(enlace(destino, titulo, 'web'), html));
}

test('de una imagen queda su texto', () => assert.equal(soloSuTexto('https://a.b/c.png', null, 'un gato'), 'un gato'));

for (const [texto, html] of [
  ['', ''],
  ['**hola**', '<p><strong>hola</strong></p>\n'],
  ['1\n2', '<p>1<br>2</p>\n'],
  ['| a |\n|---|\n| 1 |', '<table>\n<thead>\n<tr>\n<th>a</th>\n</tr>\n</thead>\n<tbody><tr>\n<td>1</td>\n</tr>\n</tbody></table>\n'],
  ['<img src=x onerror=alert(1)>', '&lt;img src=x onerror=alert(1)&gt;'],
  ['y <script>mal()</script>', '<p>y &lt;script&gt;mal()&lt;/script&gt;</p>\n'],
  ['![a & b](https://x.y/z.png)', '<p>a &amp; b</p>\n'],
  ['[x](javascript:alert(1))', '<p>x</p>\n'],
  ['😀', '<p>😀</p>\n'],
]) {
  test(`«${texto.replaceAll('\n', '·')}» es ${JSON.stringify(html)}`, () => assert.equal(MARKDOWN.parse(texto), html));
}
