import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearFijarProyectos } from '../fijar-proyectos.js';
import { plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { ACCESO, ANA, BASE_DE_LA_INSTANCIA, JWT } from '../../compartido/pruebas/constantes.js';
import { baseDeProyectosFalsa } from './ayudantes.js';
import { ALFA, DESCONOCIDO, GRUPOS, NO_SE_LEEN, NUBE, SIN_LEER, YA_NO_EXISTE } from './constantes.js';

test('guarda en la instancia los proyectos marcados, con su nombre y su token, una vez cada uno, con el JWT de quien actúa', async (t) => {
  const plataforma = plataformaFalsa();
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  await crearFijarProyectos(plataforma)(JWT, ANA.id, [NUBE, ALFA, NUBE]);
  assert.deepEqual(plataforma.llamadas.at(-1), [JWT, 'platform_set_knowledge', { p_user: ANA.id, p_base: BASE_DE_LA_INSTANCIA.id, p_groups: [{ name: 'Nube', token: 'token-nube' }, { name: 'Alfa', token: 'token-alfa' }] }]);
  assert.ok(plataforma.llamadas.every(([jwt]) => jwt === JWT));
});

test('sin proyectos marcados, deja a la persona sin ninguno', async (t) => {
  const plataforma = plataformaFalsa();
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  await crearFijarProyectos(plataforma)(JWT, ANA.id, []);
  assert.deepEqual(plataforma.llamadas.at(-1), [JWT, 'platform_set_knowledge', { p_user: ANA.id, p_base: BASE_DE_LA_INSTANCIA.id, p_groups: [] }]);
});

test('con el máximo de proyectos repetidos, guarda cada uno una vez', async (t) => {
  const plataforma = plataformaFalsa();
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  await crearFijarProyectos(plataforma)(JWT, ANA.id, Array.from({ length: 1000 }, () => ALFA));
  assert.deepEqual(plataforma.llamadas.at(-1)[2].p_groups, [{ name: 'Alfa', token: 'token-alfa' }]);
});

test('si algún proyecto ya no está en la base, 409 y no guarda nada', async (t) => {
  const plataforma = plataformaFalsa();
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  await assert.rejects(crearFijarProyectos(plataforma)(JWT, ANA.id, [ALFA, DESCONOCIDO]), { status: 409, message: YA_NO_EXISTE });
  assert.ok(plataforma.llamadas.every(([, nombre]) => nombre !== 'platform_set_knowledge'));
});

for (const [caso, opciones] of [['sin base en la instancia', { bases: [] }], ['sin el acceso a su base', { conexiones: [] }], ['con el acceso de otra base', { conexiones: [{ ...ACCESO, id: 'otra-base' }] }]]) {
  test(`${caso}, 400 y no guarda nada`, async (t) => {
    const plataforma = plataformaFalsa(opciones);
    baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
    await assert.rejects(crearFijarProyectos(plataforma)(JWT, ANA.id, [ALFA]), { status: 400, message: NO_SE_LEEN });
    assert.ok(plataforma.llamadas.every(([, nombre]) => nombre !== 'platform_set_knowledge'));
  });
}

for (const [caso, base] of SIN_LEER) {
  test(`si ${caso}, 400 y no guarda nada`, async (t) => {
    const plataforma = plataformaFalsa();
    baseDeProyectosFalsa(t, base);
    await assert.rejects(crearFijarProyectos(plataforma)(JWT, ANA.id, [ALFA]), { status: 400, message: NO_SE_LEEN });
    assert.ok(plataforma.llamadas.every(([, nombre]) => nombre !== 'platform_set_knowledge'));
  });
}

test('lo que rechaza la instancia llega tal cual', async (t) => {
  const rechazo = Object.assign(new Error('Ese usuario no existe.'), { status: 404 });
  baseDeProyectosFalsa(t, { grupos: [200, GRUPOS] });
  await assert.rejects(crearFijarProyectos(plataformaFalsa({ falla: { platform_set_knowledge: rechazo } }))(JWT, ANA.id, [ALFA]), rechazo);
});
