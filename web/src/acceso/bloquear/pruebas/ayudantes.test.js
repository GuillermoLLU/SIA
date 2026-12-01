import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cuerpoElegirPin, problemaPin } from '../ayudantes.js';

test('un PIN bien formado y repetido igual no tiene problema', () => {
  assert.equal(problemaPin('1234', '1234', 4), '');
  assert.equal(problemaPin('0000', '0000', 4), '');
  assert.equal(problemaPin('9999', '9999', 4), '');
});

for (const pin of ['', '123', '12345', '12a4', '12 4']) {
  test(`un PIN que no son 4 cifras tiene problema: ${JSON.stringify(pin)}`, () => {
    assert.equal(problemaPin(pin, pin, 4), 'El PIN son 4 dígitos.');
  });
}

test('dos PIN distintos tienen problema', () => {
  assert.equal(problemaPin('1234', '1235', 4), 'Los dos PIN no coinciden.');
  assert.equal(problemaPin('1234', '', 4), 'Los dos PIN no coinciden.');
});

test('el cuerpo del diálogo lleva los dos campos, sin tope de caracteres, con el largo y, si lo hay, el motivo escapado', () => {
  assert.equal(cuerpoElegirPin(4, ''), `<p>Aún no tienes PIN. Es el que pedirá SIA para volver a mostrar la pantalla.</p>
        <input class="settings-input" id="lock-dlg-1" type="password" inputmode="numeric" placeholder="PIN (4 dígitos)" autocomplete="new-password" />
        <input class="settings-input" id="lock-dlg-2" type="password" inputmode="numeric" placeholder="repite el PIN" autocomplete="new-password" />
        <p class="dialog-note">Podrás cambiarlo en Configuración → Seguridad.</p>
        `);
  assert.match(cuerpoElegirPin(4, 'a <b>'), /<div class="link-form-err">a &lt;b&gt;<\/div>$/);
});

test('el largo que da el bridge entra escapado en el cuerpo del diálogo', () => {
  const cuerpo = cuerpoElegirPin('4"><img src=x>', '');
  assert.equal(cuerpo.includes('<img'), false);
  assert.match(cuerpo, /placeholder="PIN \(4&quot;&gt;&lt;img src=x&gt; dígitos\)"/);
});
