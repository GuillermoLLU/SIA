import { test } from 'node:test';
import assert from 'node:assert/strict';
import { comprobarRevision, copilotDeLaRevision, cuentasDe, hastaQueDiga, lanzarRevision, libreOtraVez, puertoLibre, terminado } from './ayudantes.js';
import { COPILOT_FALSO, ESPERA_MS, LENTA, ORDEN, REVISION_BUENA, USO } from './constantes.js';

test('npm run revision -- <puerto> sirve SIA por ese puerto con las dos cuentas y, al escribirle salir, lo cierra todo y sale con 0', LENTA, async (t) => {
  const puerto = await puertoLibre();
  const proceso = lanzarRevision(t, ORDEN, puerto);
  const salida = await hastaQueDiga(proceso, /luis@sia\.test/, ESPERA_MS);
  assert.match(salida, new RegExp(`^SIA de revisión \\(rama [^)]+\\) en http://localhost:${puerto}/\\?ws=${puerto}&api=${puerto}$`, 'm'));
  const cuentas = cuentasDe(salida);
  const revision = await comprobarRevision(puerto, [{ email: 'elena@sia.test', password: cuentas['elena@sia.test'] }, { email: 'luis@sia.test', password: cuentas['luis@sia.test'] }]);
  assert.deepEqual(revision, REVISION_BUENA);
  proceso.stdin.write('salir\n');
  assert.equal(await terminado(proceso), 0);
  assert.equal(await libreOtraVez(puerto), true);
});

test('el Copilot de la revisión es falso: ni entrar ni salir llegan a GitHub', LENTA, async (t) => {
  const puerto = await puertoLibre();
  const proceso = lanzarRevision(t, ORDEN, puerto);
  const cuentas = cuentasDe(await hastaQueDiga(proceso, /luis@sia\.test/, ESPERA_MS));
  assert.deepEqual(await copilotDeLaRevision(puerto, 'elena@sia.test', cuentas['elena@sia.test']), COPILOT_FALSO);
});

test('sin puerto, dice el uso y sale con 2', async (t) => {
  const proceso = lanzarRevision(t, ORDEN);
  assert.equal(await terminado(proceso), 2);
  assert.equal(proceso.errores, `${USO}\n`);
});
