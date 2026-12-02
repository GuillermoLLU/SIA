import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fichaHtml } from '../ayudantes-vista.js';
import { FOTO, NOTAS } from './constantes.js';

test('la ficha de una imagen lleva su miniatura, y la de otro fichero, su extensión', () => {
  assert.equal(fichaHtml(FOTO, 2), '<span class="cp-file" data-marca="adjunto-en-la-caja" title="3-foto.PNG"><img src="blob:&quot;1&quot;" alt=""><span class="cp-file-name">foto.PNG</span><button type="button" data-quita="2" aria-label="Quitar">×</button></span>');
  assert.equal(fichaHtml(NOTAS, 0), '<span class="cp-file" data-marca="adjunto-en-la-caja" title="4-&lt;notas&gt;.p&lt;f"><i class="cp-file-ico">P&lt;F</i><span class="cp-file-name">&lt;notas&gt;.p&lt;f</span><button type="button" data-quita="0" aria-label="Quitar">×</button></span>');
});
