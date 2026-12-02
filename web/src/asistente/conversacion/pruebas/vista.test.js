import { test } from 'node:test';
import assert from 'node:assert/strict';
import { marcoHtml, pieHtml } from '../ayudantes-vista.js';

test('el marco lleva su saludo y, si se puede cerrar, «Nuevo chat»', () => {
  assert.match(marcoHtml({ saludo: '¿Qué <tal>?', alCerrar: () => {} }), /saludo-de-la-conversacion">¿Qué &lt;tal&gt;\?<\/div><\/div><div class="cv-top"><button[^>]*data-marca="nuevo-chat"[^>]*>Nuevo chat<\/button><\/div><div class="cv-dock"/);
  assert.match(marcoHtml({ saludo: '' }), /saludo-de-la-conversacion"><\/div><\/div><div class="cv-dock" data-marca="muelle"><\/div>$/);
});

test('el pie lleva las skills solo si se pueden pedir', () => {
  assert.match(pieHtml({ alPedirSkills: () => {} }), /<span class="cv-foot-mid"><button[^>]*data-marca="pedir-skills"/);
  assert.match(pieHtml({}), /<span class="cv-foot-mid"><\/span>/);
});
