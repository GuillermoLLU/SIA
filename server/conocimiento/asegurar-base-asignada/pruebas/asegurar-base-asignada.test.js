import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearAsegurarBaseAsignada } from '../asegurar-base-asignada.js';
import { crearBaseAsignada } from '../../compartido/base-asignada.js';
import { autenticacionFalsa, avisosDelRegistro, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { BASE_ASIGNADA, FILAS_ASIGNADAS, SESION_AGENTE, SESION_GESTORA, SESIONES } from '../../compartido/pruebas/constantes.js';

test('carga la base asignada a quien llama, con su JWT, sin revisar ninguna clave', async (t) => {
  avisosDelRegistro(t);
  const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
  const baseAsignada = crearBaseAsignada(async () => {});
  await crearAsegurarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada)(SESION_GESTORA.token);
  assert.deepEqual([baseAsignada.actual(), plataforma.llamadas], [BASE_ASIGNADA, [[SESION_GESTORA.accessToken, 'platform_my_knowledge', undefined]]]);
});

test('si llegan varias peticiones a la vez, la carga una sola vez y todas esperan a esa', async (t) => {
  avisosDelRegistro(t);
  const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
  const baseAsignada = crearBaseAsignada(async () => {});
  const asegurar = crearAsegurarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada);
  const [primera, segunda, tercera] = [asegurar(SESION_AGENTE.token), asegurar(SESION_AGENTE.token), asegurar(SESION_GESTORA.token)];
  assert.equal(primera, segunda);
  assert.equal(segunda, tercera);
  await Promise.all([primera, segunda, tercera]);
  assert.deepEqual([plataforma.llamadas.length, baseAsignada.actual()], [1, BASE_ASIGNADA]);
});

test('acabada una carga, la siguiente petición vuelve a cargarla', async (t) => {
  avisosDelRegistro(t);
  const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
  const asegurar = crearAsegurarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), crearBaseAsignada(async () => {}));
  await asegurar(SESION_AGENTE.token);
  await asegurar(SESION_AGENTE.token);
  assert.equal(plataforma.llamadas.length, 2);
});

for (const token of [undefined, '', 'token-que-no-es-de-nadie']) {
  test(`sin una sesión válida no carga nada: ${JSON.stringify(token)}`, async (t) => {
    avisosDelRegistro(t);
    const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
    const baseAsignada = crearBaseAsignada(async () => {});
    await crearAsegurarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada)(token);
    assert.deepEqual([plataforma.llamadas, baseAsignada.actual()], [[], null]);
  });
}

test('si no se puede cargar, lo deja en el registro, no rompe y la siguiente petición lo vuelve a intentar', async (t) => {
  const registro = avisosDelRegistro(t);
  const plataforma = plataformaFalsa({ falla: { platform_my_knowledge: new Error('la instancia no responde') } });
  const asegurar = crearAsegurarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), crearBaseAsignada(async () => {}));
  await asegurar(SESION_AGENTE.token);
  await asegurar(SESION_AGENTE.token);
  assert.deepEqual([plataforma.llamadas.length, registro()], [2, ['[sia] no se pudo cargar el conocimiento asignado: la instancia no responde', '[sia] no se pudo cargar el conocimiento asignado: la instancia no responde']]);
});
