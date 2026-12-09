import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pedir } from '../../../shared/pruebas/ayudantes.js';
import { fotoCon, fotoQueSePoneAlDia, lecturaFalsa, servirComo } from '../../compartido/pruebas/ayudantes.js';
import { DE_RELACIONES, ESTA } from '../../compartido/pruebas/constantes.js';
import { rutaVerIncidencia } from '../rutas.js';

const ANTIGUA = { ...DE_RELACIONES, id: 'INC1', text: 'Resuelta hace tiempo', status: 'CLOSED' };

test('una de la foto, sin ir a Remedy; una que no está, de Remedy ahora', async (t) => {
  const lectura = lecturaFalsa({ incidencias: [ANTIGUA] });
  const url = await servirComo(t, rutaVerIncidencia({ foto: fotoCon(t, [ESTA]), lectura }));
  assert.deepEqual([await pedir(`${url}/INC5/detail`, 'GET'), await pedir(`${url}/INC1/detail`, 'GET')], [{ status: 200, body: { issue: ESTA } }, { status: 200, body: { issue: ANTIGUA } }]);
  assert.deepEqual(lectura.pedidas, [['incidencias', ['INC1']]]);
});

test('una que no es una issue no existe; una que no está ni en la foto ni en Remedy, tampoco', async (t) => {
  const url = await servirComo(t, rutaVerIncidencia({ foto: fotoCon(t, [ESTA]), lectura: lecturaFalsa() }));
  assert.deepEqual([await pedir(`${url}/x/detail`, 'GET'), await pedir(`${url}/INC9/detail`, 'GET')], [
    { status: 404, body: { error: 'No existe.' } }, { status: 404, body: { error: 'Esa incidencia no está en la foto ni en Remedy.' } },
  ]);
});

test('busca en la foto puesta al día; si Remedy falla, su error', async (t) => {
  const alDia = await servirComo(t, rutaVerIncidencia({ foto: fotoQueSePoneAlDia(t, [ESTA]), lectura: lecturaFalsa() }));
  const falla = await servirComo(t, rutaVerIncidencia({ foto: fotoCon(t, [ESTA]), lectura: lecturaFalsa({ incidencias: Object.assign(new Error('Remedy no responde.'), { status: 503 }) }) }));
  assert.deepEqual([(await pedir(`${alDia}/INC5/detail`, 'GET')).status, await pedir(`${falla}/INC1/detail`, 'GET')], [200, { status: 503, body: { error: 'Remedy no responde.' } }]);
});
