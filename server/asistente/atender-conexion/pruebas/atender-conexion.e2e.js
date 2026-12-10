import { test } from 'node:test';
import assert from 'node:assert/strict';
import { E2E } from '../../../shared/pruebas/constantes.js';
import { abrirSocket } from '../../compartido/pruebas/ayudantes-e2e-chat.js';
import { PIN } from './constantes.js';

test('lo que no es un mensaje se ignora y la conexión sigue', E2E, async (t) => {
  const { mandar, mandarTal, hasta } = await abrirSocket(t);
  for (const raro of ['null', '7', '{', '[]']) mandarTal(raro);
  mandar({ type: 'attach', sessionId: 's9' });
  assert.deepEqual(await hasta(({ type }) => type === 'gone'), { type: 'gone' });
});

test('con el candado echado no se atiende una conexión nueva', E2E, async (t) => {
  const { pedirA, otro } = await abrirSocket(t);
  await pedirA('/lock/on', { metodo: 'POST', cuerpo: { key: PIN } });
  const { cerrado, contado } = await otro();
  const [{ code }] = await cerrado;
  assert.deepEqual([code, contado], [4423, []]);
});
