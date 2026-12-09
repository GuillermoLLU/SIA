import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, fotoQueSePoneAlDia, lecturaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA } from '../../compartido/pruebas/constantes.js';
import { rutaBuscarAntecedentes } from '../rutas.js';

const de = (id, cambios = {}) => ({ ...DE_RELACIONES, id, text: id, ...cambios });
const RESUELTA = de('INC1', { status: 'RESOLVED', resolved: '2026-11-20 10:00', center: '100999', categorization: { product: ['AYS PL', '', 'PACKING'] } });

test('las resueltas del periodo con los filtros, y los antecedentes que ya tiene su grupo', async (t) => {
  const lectura = lecturaFalsa({ resueltas: [RESUELTA, de('INC2', { status: 'CLOSED', resolved: '2026-11-21 10:00' })], relaciones: { INC5: { parent: 'INC1' }, INC1: { children: ['INC5'] } }, incidencias: [RESUELTA] });
  const url = await servirComo(t, rutaBuscarAntecedentes({ foto: fotoCon(t, [ESTA]), lectura }));
  const { status, body } = await pedir(`${url}/INC5/background?center=&days=30`, 'GET');
  assert.deepEqual([status, body.days, body.filters, body.candidates.map((c) => [c.id, c.centerName]), body.group.parent, body.group.found.map((c) => [c.id, c.centerName, c.inFamily])], [
    200, 30, { center: '', module: '', q: '' }, [['INC2', 'BR'], ['INC1', 'PL']], 'INC1', [['INC1', 'PL', false]],
  ]);
  assert.deepEqual(lectura.pedidas[0], ['resueltas', 30]);
});

test('sin periodo, los últimos 3 meses; sin grupo, no tiene antecedentes', async (t) => {
  const lectura = lecturaFalsa();
  const url = await servirComo(t, rutaBuscarAntecedentes({ foto: fotoCon(t, [ESTA]), lectura }));
  const { body } = await pedir(`${url}/INC5/background`, 'GET');
  assert.deepEqual([body.days, body.filters, body.group, lectura.pedidas[0]], [90, { center: '100297', module: '', q: '' }, { parent: null, found: [] }, ['resueltas', 90]]);
});

test('sin Remedy, que se configure; una que no es una issue o que no está en la foto, no existe', async (t) => {
  const url = await servirComo(t, rutaBuscarAntecedentes({ foto: fotoCon(t, [ESTA]), lectura: lecturaFalsa({ relaciones: null }) }));
  assert.deepEqual([await pedir(`${url}/INC5/background`, 'GET'), await pedir(`${url}/x/background`, 'GET'), await pedir(`${url}/INC9/background`, 'GET')], [
    { status: 409, body: { error: 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.' } },
    { status: 404, body: { error: 'No existe.' } }, { status: 404, body: { error: 'Esa incidencia ya no está en la foto.' } },
  ]);
});

test('busca en la foto puesta al día', async (t) => {
  const url = await servirComo(t, rutaBuscarAntecedentes({ foto: fotoQueSePoneAlDia(t, [ESTA]), lectura: lecturaFalsa() }));
  assert.equal((await pedir(`${url}/INC5/background`, 'GET')).status, 200);
});
