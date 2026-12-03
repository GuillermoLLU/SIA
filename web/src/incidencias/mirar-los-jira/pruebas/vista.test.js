import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOTON_HTML } from '../constantes-vista.js';

test('«Refrescar» es un botón con el icono de recargar y lo que hace en su título', () => {
  assert.match(BOTON_HTML, /^<button type="button" class="iss-refresh" data-refresh title="Volver a leer la mesa y mirar los Jira"><svg [^]*<\/svg>Refrescar<\/button>$/);
});
