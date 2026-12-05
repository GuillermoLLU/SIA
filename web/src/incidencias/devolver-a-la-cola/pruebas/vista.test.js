import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dialogoHtml } from '../ayudantes-vista.js';
import { AVISO, DEVOLVER, TITULO } from '../constantes.js';

test('el cuerpo del diálogo: el número y el título de la issue, escapados, y que volverá a la cola para cualquiera', () => {
  assert.equal(dialogoHtml('INC<1>', 'PDA <sin> red'), '<div class="iss-dlg-issue"><span class="iss-dlg-code">INC&lt;1&gt;</span><span class="iss-dlg-text">PDA &lt;sin&gt; red</span></div>\n  <p class="iss-dlg-p">Volverá a la cola y podrá cogerla cualquier compañero.</p>');
  assert.deepEqual([TITULO, DEVOLVER, AVISO], ['Devolver a la cola', 'Devolver', 'Devuelta a la cola.']);
});
