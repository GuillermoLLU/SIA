import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cargarAsignada } from '../cargar-asignada.js';
import { crearBaseAsignada } from '../base-asignada.js';
import { plataformaFalsa } from './ayudantes.js';
import { BASE_ASIGNADA, CLAVES_DE_PODER, FILAS_ASIGNADAS, FILAS_EN_EL_LIMITE, JWT, RESPUESTAS_SIN_BASE, TOKENS_MEZCLADOS, TOKENS_QUE_QUEDAN } from './constantes.js';

test('convierte lo asignado en la base en uso, leído con el JWT de quien llama', async () => {
  const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
  const baseAsignada = crearBaseAsignada(async () => {});
  await cargarAsignada(plataforma, baseAsignada, JWT);
  assert.deepEqual([baseAsignada.actual(), plataforma.llamadas], [BASE_ASIGNADA, [[JWT, 'platform_my_knowledge', undefined]]]);
});

for (const [caso, respuesta] of RESPUESTAS_SIN_BASE) {
  test(`si lo asignado no vale (${caso}), se queda sin base`, async () => {
    const baseAsignada = crearBaseAsignada(async () => {});
    await baseAsignada.cambiarA(BASE_ASIGNADA);
    await cargarAsignada(plataformaFalsa({ asignado: respuesta }), baseAsignada, JWT);
    assert.equal(baseAsignada.actual(), null);
  });
}

for (const [caso, fila] of FILAS_EN_EL_LIMITE) {
  test(`acepta lo asignado con ${caso}`, async () => {
    const baseAsignada = crearBaseAsignada(async () => {});
    await cargarAsignada(plataformaFalsa({ asignado: [fila] }), baseAsignada, JWT);
    assert.deepEqual(baseAsignada.actual(), { ...BASE_ASIGNADA, name: fila.base_name, url: fila.url, key: fila.publishable_key, tokens: [fila.group_token] });
  });
}

test('se salta las filas que no valen y toma la base de la primera que vale', async () => {
  const baseAsignada = crearBaseAsignada(async () => {});
  await cargarAsignada(plataformaFalsa({ asignado: [null, { ...FILAS_ASIGNADAS[0], url: 'http://otra' }, ...FILAS_ASIGNADAS] }), baseAsignada, JWT);
  assert.deepEqual(baseAsignada.actual(), BASE_ASIGNADA);
});

test('de los tokens, solo los que tienen forma de token, una vez cada uno y en su orden', async () => {
  const baseAsignada = crearBaseAsignada(async () => {});
  await cargarAsignada(plataformaFalsa({ asignado: TOKENS_MEZCLADOS.map((token) => ({ ...FILAS_ASIGNADAS[0], group_token: token })) }), baseAsignada, JWT);
  assert.deepEqual(baseAsignada.actual().tokens, TOKENS_QUE_QUEDAN);
});

for (const [clave, esperada] of CLAVES_DE_PODER) {
  test(`una clave de poder ${JSON.stringify(clave).slice(0, 30)} queda como ${JSON.stringify(esperada).slice(0, 30)}`, async () => {
    const baseAsignada = crearBaseAsignada(async () => {});
    await cargarAsignada(plataformaFalsa({ asignado: [{ ...FILAS_ASIGNADAS[0], power_key: clave }] }), baseAsignada, JWT);
    assert.equal(baseAsignada.actual().powerKey, esperada);
  });
}
