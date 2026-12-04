import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { servirRuta } from '../../compartido/pruebas/ayudantes.js';
import { rutaConstruirSql } from '../rutas.js';
import { NO_VALE } from './constantes.js';

test('el SQL del periodo, con el último día incluido', async (t) => {
  const { status, body } = await pedir(`${await servirRuta(t, rutaConstruirSql)}/?from=2026-01-01&to=2026-01-31`, 'GET');
  assert.equal(status, 200);
  assert.match(body.sql, /REPORTEDDATE >= TO_TIMESTAMP_NTZ\('2026-01-01 00:00:00.000', 'YYYY-MM-DD HH24:MI:SS.FF3'\) AND REPORTEDDATE < TO_TIMESTAMP_NTZ\('2026-02-01 00:00:00.000'/);
});

test('un solo día: desde ese día hasta el siguiente', async (t) => {
  const { body } = await pedir(`${await servirRuta(t, rutaConstruirSql)}/?from=2026-12-31&to=2026-12-31`, 'GET');
  assert.match(body.sql, /< TO_TIMESTAMP_NTZ\('2027-01-01 00:00:00.000'/);
});

for (const [caso, consulta] of [['sin fechas', ''], ['vacías', 'from=&to='], ['al revés', 'from=2026-01-31&to=2026-01-01'], ['una que no existe', 'from=2026-02-30&to=2026-03-01'], ['en otro formato', 'from=01/03/2026&to=2026-03-01'], ['con texto', 'from=hoy&to=mañana']]) {
  test(`fechas ${caso}: 400`, async (t) => {
    assert.deepEqual(await pedir(`${await servirRuta(t, rutaConstruirSql)}/?${consulta}`, 'GET'), NO_VALE);
  });
}
