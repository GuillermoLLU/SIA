import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fasesDeLasAbiertas } from '../ayudantes-abiertas.js';
import { graficaDeFases } from '../ayudantes-grafica.js';
import { fasesDeLasResueltas } from '../ayudantes-resueltas.js';
import { RESUELTAS } from '../constantes-modos.js';
import { modeloDePrueba, pintar } from './ayudantes.js';
import { AL_LIMITE, AL_LIMITE_ABIERTAS, AL_LIMITE_FILAS, AL_LIMITE_LADO, AL_LIMITE_SITUACION, JUSTO_VISIBLE, NADIE_FUERA } from './constantes-limites.js';

test('al límite: un Jira y un THesc por estados en el minuto 0 cuentan; una abierta con una resolución de antes no es resuelta', () => {
  const m = modeloDePrueba({ columnas: AL_LIMITE, abiertas: AL_LIMITE_ABIERTAS, situacion: AL_LIMITE_SITUACION, filas: AL_LIMITE_FILAS, lado: AL_LIMITE_LADO });
  assert.deepEqual(fasesDeLasResueltas(m, AL_LIMITE_FILAS), { esc: { n: 1, out: NADIE_FUERA, seg: [0, 5, 1, 102, 10] }, plain: { n: 0, seg: [null, null, null, null] } });
  assert.deepEqual(fasesDeLasAbiertas(m, AL_LIMITE_FILAS), { esc: { n: 1, out: NADIE_FUERA, seg: [0, 0, 0, 0, 5] }, plain: { n: 2, seg: [0, 18500, 0, 0] } });
});

test('al límite, en la pestaña: la abierta con una resolución de antes no sale en lo resuelto', () => {
  const { ui } = pintar({ columnas: AL_LIMITE, abiertas: AL_LIMITE_ABIERTAS, situacion: AL_LIMITE_SITUACION, filas: AL_LIMITE_FILAS, lado: AL_LIMITE_LADO });
  assert.deepEqual(ui.timesSheet.list, [0]);
});

test('un tramo justo en el 8 % de la barra más larga ya lleva su tiempo escrito', () => {
  const html = graficaDeFases([{ who: 'Indra', p: { esc: { n: 0, out: NADIE_FUERA, seg: [null, null, null, null, null] }, plain: { n: 1, seg: JUSTO_VISIBLE } } }], 'ayer', RESUELTAS);
  assert.match(html, /flex-grow:80\.0"[^>]*>1,3 h<\/i>/);
});
