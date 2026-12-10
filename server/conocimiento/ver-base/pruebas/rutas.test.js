import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rutaVerBase } from '../rutas.js';
import { pedir, servirConSesion } from '../../../shared/pruebas/ayudantes.js';
import { QUIEN } from '../../../shared/pruebas/constantes.js';
import { plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ACCESO, BASE_DE_LA_INSTANCIA } from '../../compartido/pruebas/constantes.js';
import { baseDeProyectosFalsa } from './ayudantes.js';
import { GRUPOS, NO_SE_LEEN, PROYECTOS, SIN_LEER } from './constantes.js';

test('da la base de la instancia con sus proyectos por nombre, cada uno con la huella de su token y sin el token, leída con el JWT de quien llama', async (t) => {
  const plataforma = plataformaFalsa();
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  const url = await servirConSesion(t, rutaVerBase(plataforma));
  const respuesta = await pedir(`${url}/base`, 'GET');
  assert.deepEqual(respuesta, { status: 200, body: { base: { ...BASE_DE_LA_INSTANCIA, groups: PROYECTOS, groupsError: null } } });
  assert.ok(!JSON.stringify(respuesta).includes('token-') && !JSON.stringify(respuesta).includes(ACCESO.power_key));
  assert.deepEqual(plataforma.llamadas.map(([jwt]) => jwt), [QUIEN.accessToken, QUIEN.accessToken]);
});

test('una base sin proyectos da la lista vacía', async (t) => {
  baseDeProyectosFalsa(t);
  const url = await servirConSesion(t, rutaVerBase(plataformaFalsa()));
  assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 200, body: { base: { ...BASE_DE_LA_INSTANCIA, groups: [], groupsError: null } } });
});

test('sin base en la instancia, la base es nula', async (t) => {
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  const url = await servirConSesion(t, rutaVerBase(plataformaFalsa({ bases: [] })));
  assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 200, body: { base: null } });
});

for (const conexiones of [[], [{ ...ACCESO, id: 'otra-base' }]]) {
  test(`sin el acceso a su base en la instancia, sin proyectos y sin motivo: ${conexiones.length} accesos`, async (t) => {
    baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
    const url = await servirConSesion(t, rutaVerBase(plataformaFalsa({ conexiones })));
    assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 200, body: { base: { ...BASE_DE_LA_INSTANCIA, groups: null, groupsError: null } } });
  });
}

for (const [caso, base] of SIN_LEER) {
  test(`si ${caso}, sin proyectos y con el motivo`, async (t) => {
    baseDeProyectosFalsa(t, base);
    const url = await servirConSesion(t, rutaVerBase(plataformaFalsa()));
    assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 200, body: { base: { ...BASE_DE_LA_INSTANCIA, groups: null, groupsError: NO_SE_LEEN } } });
  });
}

test('si la instancia no responde, 503 con su motivo', async (t) => {
  const caida = Object.assign(new Error('Sin conexión con la base de la instancia.'), { status: 503 });
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  const url = await servirConSesion(t, rutaVerBase(plataformaFalsa({ falla: { platform_list_bases: caida } })));
  assert.deepEqual(await pedir(`${url}/base`, 'GET'), { status: 503, body: { error: 'Sin conexión con la base de la instancia.' } });
});
