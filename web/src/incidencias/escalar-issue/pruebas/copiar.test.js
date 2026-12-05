import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COPIADO_MS, NO_SE_COPIA } from '../constantes.js';
import { FADE_MS, PHASE_MS } from '../../../ui/wizard.js';
import { avanzar, conBorrador, portapapeles, pulsar } from './ayudantes.js';
import { AL_ESCALAR, ASUNTO, EN_EL_RESUMEN } from './constantes-pantalla.js';
import { GUARDADO } from './constantes.js';

test('copiar el asunto del chat N3 lo deja en el portapapeles y el botón dice «Copiado» un momento', async (t) => {
  const copiados = [];
  portapapeles(t, async (texto) => { copiados.push(texto); });
  const { f, avisos } = await conBorrador(t, GUARDADO);
  const boton = f().querySelector('[data-copy]');
  await pulsar(boton);
  assert.deepEqual([copiados, boton.textContent, avisos], [[ASUNTO], 'Copiado', []]);
  await avanzar(t, COPIADO_MS - 1);
  assert.equal(boton.textContent, 'Copiado');
  await avanzar(t, 1);
  assert.equal(boton.textContent, 'Copiar asunto');
});

test('si el navegador no deja copiar, lo avisa y el botón no cambia', async (t) => {
  portapapeles(t, async () => { throw new Error('Sin permiso'); });
  const { f, avisos } = await conBorrador(t, GUARDADO);
  const boton = f().querySelector('[data-copy]');
  await pulsar(boton);
  assert.deepEqual([avisos, boton.textContent], [[NO_SE_COPIA], 'Copiar asunto']);
});

test('copiar el ticket del escalado creado', async (t) => {
  const copiados = [];
  portapapeles(t, async (texto) => { copiados.push(texto); });
  const { f } = await conBorrador(t, EN_EL_RESUMEN, { rutas: { [AL_ESCALAR]: () => ({ status: 200, body: { ok: true } }) } });
  await avanzar(t, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  await pulsar(f().querySelector('[data-confirm-send]'));
  await avanzar(t, FADE_MS, PHASE_MS, PHASE_MS, PHASE_MS, PHASE_MS, FADE_MS);
  const boton = f().querySelector('[data-esc-done] [data-copy]');
  await pulsar(boton);
  assert.deepEqual([copiados, boton.textContent], [['SISUPAC-0000'], 'Copiado']);
  await avanzar(t, COPIADO_MS);
  assert.equal(boton.textContent, 'Copiar');
});
