import { test } from 'node:test';
import assert from 'node:assert/strict';
import { subirAlBridge } from '../ayudantes-bridge.js';
import { bridgeFalso, fichero } from './ayudantes.js';
import { API_BASE, CARGADA, CON_CSV, NO_ES_CSV, NOMBRE_MAXIMO, NOMBRE_RARO } from './constantes.js';

test('subir el CSV lo manda tal cual, como text/csv, con su nombre en la dirección, y devuelve lo que dice el bridge', async () => {
  const { api, llamadas } = bridgeFalso(CARGADA);
  const csv = fichero();
  assert.deepEqual(await subirAlBridge(api, csv), CARGADA().body);
  assert.deepEqual(llamadas, [{ url: `${API_BASE}/issues/csv?name=consulta.csv`, metodo: 'POST', cabeceras: CON_CSV, cuerpo: csv }]);
});

test('el nombre va entero y codificado: con espacios, símbolos y emojis, y con los 200 caracteres que admite el bridge', async () => {
  const { api, llamadas } = bridgeFalso(CARGADA);
  await subirAlBridge(api, fichero(NOMBRE_RARO));
  await subirAlBridge(api, fichero(NOMBRE_MAXIMO));
  const nombres = llamadas.map(({ url }) => new URL(url).searchParams.get('name'));
  assert.deepEqual([nombres, llamadas[0].url], [[NOMBRE_RARO, NOMBRE_MAXIMO], `${API_BASE}/issues/csv?name=consulta%20%26%2050%25%20%C3%B1%2F%20%231%20%F0%9F%98%80.csv`]);
});

test('si el bridge no lo acepta, el error lleva su motivo', async () => {
  const { api } = bridgeFalso(NO_ES_CSV);
  await assert.rejects(subirAlBridge(api, fichero(`${NOMBRE_MAXIMO}x`)), { message: 'Elige un fichero .csv.', status: 400 });
});
