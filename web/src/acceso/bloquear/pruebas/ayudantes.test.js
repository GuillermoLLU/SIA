import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuerpoElegirPin } from '../ayudantes.js';

test('el cuerpo del diálogo lleva los dos campos, sin tope de caracteres, con el largo y, si lo hay, el motivo escapado', () => {
  assert.equal(cuerpoElegirPin(4, ''), `<p>Aún no tienes PIN. Es el que pedirá SIA para volver a mostrar la pantalla.</p>
        <input class="settings-input" id="lock-dlg-1" data-marca="pin" type="password" inputmode="numeric" placeholder="PIN (4 dígitos)" autocomplete="new-password" />
        <input class="settings-input" id="lock-dlg-2" data-marca="repetir-pin" type="password" inputmode="numeric" placeholder="repite el PIN" autocomplete="new-password" />
        <p class="dialog-note">Podrás cambiarlo en Configuración → Seguridad.</p>
        `);
  assert.match(cuerpoElegirPin(4, 'a <b>'), /<div class="link-form-err" data-marca="motivo">a &lt;b&gt;<\/div>$/);
});

test('el largo que da el bridge entra escapado en el cuerpo del diálogo', () => {
  const cuerpo = cuerpoElegirPin('4"><img src=x>', '');
  assert.equal(cuerpo.includes('<img'), false);
  assert.match(cuerpo, /placeholder="PIN \(4&quot;&gt;&lt;img src=x&gt; dígitos\)"/);
});
