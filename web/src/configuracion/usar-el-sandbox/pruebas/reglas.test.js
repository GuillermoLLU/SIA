import { test } from 'node:test';
import assert from 'node:assert/strict';
import { textoDelSandbox } from '../ayudantes.js';
import { conectado } from '../constantes.js';
import { SANDBOX } from './constantes.js';

test('el sandbox en palabras: encendido, adónde van Remedy (con su usuario) y Jira; apagado o sin saberlo, las credenciales', () => {
  assert.equal(textoDelSandbox({ on: true, ...SANDBOX }), 'Encendido: Remedy en http://127.0.0.1:8008 (usuario escritura) y Jira en http://127.0.0.1:8009. Arranca el entorno con npm run sandbox.');
  assert.deepEqual([textoDelSandbox({ on: false }), textoDelSandbox(null)], ['Apagado: SIA usa el Remedy y el Jira de tus credenciales.', 'Apagado: SIA usa el Remedy y el Jira de tus credenciales.']);
  assert.equal(conectado({ user: 'escritura', url: 'http://127.0.0.1:8008' }), 'conectado ✓ — escritura lee incidencias en http://127.0.0.1:8008');
});
