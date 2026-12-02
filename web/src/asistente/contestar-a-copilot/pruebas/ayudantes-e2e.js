import assert from 'node:assert/strict';
import { ESPERA } from '../../compartido/pruebas/constantes.js';

export const contestaciones = (t, recibido) => async (pedida) => {
  const suyas = () => recibido().filter(({ id, method }) => id === pedida && !method);
  await t.waitFor(() => assert.ok(suyas().length), ESPERA);
  return suyas();
};
