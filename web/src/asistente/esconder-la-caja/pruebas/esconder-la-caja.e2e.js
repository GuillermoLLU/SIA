import { test } from 'node:test';
import { E2E } from '../../../ui/pruebas/constantes.js';
import { subirPorElHilo } from './ayudantes-e2e.js';

test('escondida al subir por el hilo, vuelve al acercar el puntero', E2E, async (t) => {
  const { pagina, pulsable } = await subirPorElHilo(t);
  await pagina.mouse.move(640, 780);
  await pulsable(true);
});

test('escondida al subir por el hilo, vuelve al llegar abajo', E2E, async (t) => {
  const { pagina, pulsable } = await subirPorElHilo(t);
  await pagina.mouse.wheel(0, 100_000);
  await pulsable(true);
});
