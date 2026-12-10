import { test } from 'node:test';
import { abrirBridge } from '../../../shared/pruebas/ayudantes-e2e.js';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { BASE_E2E, GESTORA } from '../../compartido/pruebas/constantes.js';
import { esperarA } from '../../compartido/pruebas/ayudantes.js';
import { EN_USO, HUERFANA } from './constantes.js';

test('al entrar, el bridge carga la base asignada a quien entra y, si gestiona Personas, revisa las claves del equipo sin hacerle esperar', E2E, async (t) => {
  const { salida, estado } = await abrirBridge(t, GESTORA, { base: { ...BASE_E2E, claves: [HUERFANA] } });
  await esperarA(() => salida().includes(EN_USO));
  await esperarA(() => estado().base.length === 0);
});
