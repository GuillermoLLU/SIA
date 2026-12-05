import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearRecargarBaseAsignada } from '../recargar-base-asignada.js';
import { crearBaseAsignada } from '../../compartido/base-asignada.js';
import { autenticacionFalsa, avisosDelRegistro, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { BASE_ASIGNADA, BASE_SIN_PROYECTOS, FILAS_ASIGNADAS, SESION_AGENTE, SESION_GESTORA, SESIONES } from '../../compartido/pruebas/constantes.js';
import { FILA_SIN_PROYECTOS } from './constantes.js';

test('vuelve a leer la base asignada a quien llama, con su JWT, cada vez, y solo avisa si ha cambiado', async (t) => {
  avisosDelRegistro(t);
  const plataforma = plataformaFalsa({ asignado: [FILA_SIN_PROYECTOS] });
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  const recargar = crearRecargarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada);
  await recargar(SESION_GESTORA.token);
  await recargar(SESION_GESTORA.token);
  assert.deepEqual([avisos, plataforma.llamadas.map(([jwt]) => jwt)], [[BASE_SIN_PROYECTOS], [SESION_GESTORA.accessToken, SESION_GESTORA.accessToken]]);
});

test('con proyectos nuevos, la base cambia y avisa con ellos', async (t) => {
  avisosDelRegistro(t);
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  await baseAsignada.cambiarA(BASE_SIN_PROYECTOS);
  await crearRecargarBaseAsignada(plataformaFalsa({ asignado: FILAS_ASIGNADAS }), autenticacionFalsa(SESIONES), baseAsignada)(SESION_AGENTE.token);
  assert.deepEqual(avisos, [BASE_SIN_PROYECTOS, BASE_ASIGNADA]);
});

test('si la base ya no está asignada, se queda sin base y avisa', async (t) => {
  avisosDelRegistro(t);
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  await baseAsignada.cambiarA(BASE_ASIGNADA);
  await crearRecargarBaseAsignada(plataformaFalsa(), autenticacionFalsa(SESIONES), baseAsignada)(SESION_AGENTE.token);
  assert.deepEqual([avisos, baseAsignada.actual()], [[BASE_ASIGNADA, null], null]);
});

for (const token of [undefined, '', 'token-que-no-es-de-nadie']) {
  test(`sin una sesión válida no hace nada: ${JSON.stringify(token)}`, async (t) => {
    const registro = avisosDelRegistro(t);
    const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
    await crearRecargarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), crearBaseAsignada(async () => {}))(token);
    assert.deepEqual([plataforma.llamadas, registro()], [[], []]);
  });
}

test('si no se puede leer, lo deja en el registro y conserva la base que había', async (t) => {
  const registro = avisosDelRegistro(t);
  const baseAsignada = crearBaseAsignada(async () => {});
  await baseAsignada.cambiarA(BASE_ASIGNADA);
  await crearRecargarBaseAsignada(plataformaFalsa({ falla: { platform_my_knowledge: new Error('la instancia no responde') } }), autenticacionFalsa(SESIONES), baseAsignada)(SESION_AGENTE.token);
  assert.deepEqual([baseAsignada.actual(), registro()], [BASE_ASIGNADA, ['[sia] no se pudo cargar el conocimiento asignado: la instancia no responde']]);
});
