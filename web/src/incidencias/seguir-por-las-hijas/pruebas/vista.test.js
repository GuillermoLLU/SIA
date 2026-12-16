import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuerpoHtml } from '../ayudantes-vista.js';

test('la pregunta dice las hijas que se abrirán por orden y las que se saltan, escapadas', () => {
  assert.equal(cuerpoHtml({ children: ['INC3', 'INC<2>'], skipped: ['INC4'] }), '<p class="iss-dlg-p" data-marca="hijas-por-resolver">Se abrirán por orden para resolverlas una a una: INC3, INC&lt;2&gt;.</p><p class="iss-dlg-p" data-marca="hijas-saltadas">Se saltan, porque no son tuyas o ya no están abiertas: INC4.</p>');
});

test('sin hijas que se salten, no las menciona', () => {
  assert.equal(cuerpoHtml({ children: ['INC3'], skipped: [] }), '<p class="iss-dlg-p" data-marca="hijas-por-resolver">Se abrirán por orden para resolverlas una a una: INC3.</p>');
});
