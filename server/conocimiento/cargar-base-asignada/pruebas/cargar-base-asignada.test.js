import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setImmediate as otraVuelta } from 'node:timers/promises';
import { crearCargarBaseAsignada } from '../cargar-base-asignada.js';
import { crearBaseAsignada } from '../../compartido/base-asignada.js';
import { autenticacionFalsa, avisosDelRegistro, plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { BASE_ASIGNADA, BASE_SIN_PROYECTOS, FILAS_ASIGNADAS, SESION_AGENTE, SESION_GESTORA, SESIONES } from '../../compartido/pruebas/constantes.js';
import { sinRevisar } from './ayudantes.js';
import { FILA_SIN_PROYECTOS } from './constantes.js';

test('al entrar carga la base asignada a quien entra, con sus proyectos y su clave, leída con su JWT, y solo avisa si cambia', async (t) => {
  avisosDelRegistro(t);
  const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  const cargar = crearCargarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada, sinRevisar);
  await cargar(SESION_AGENTE.token);
  await cargar(SESION_AGENTE.token);
  assert.deepEqual([avisos, baseAsignada.actual()], [[BASE_ASIGNADA], BASE_ASIGNADA]);
  assert.deepEqual(plataforma.llamadas, [[SESION_AGENTE.accessToken, 'platform_my_knowledge', undefined], [SESION_AGENTE.accessToken, 'platform_my_knowledge', undefined]]);
});

test('sin proyectos asignados, la base va sin tokens; sin clave de poder, con la clave vacía', async (t) => {
  avisosDelRegistro(t);
  const baseAsignada = crearBaseAsignada(async () => {});
  await crearCargarBaseAsignada(plataformaFalsa({ asignado: [FILA_SIN_PROYECTOS] }), autenticacionFalsa(SESIONES), baseAsignada, sinRevisar)(SESION_AGENTE.token);
  assert.deepEqual(baseAsignada.actual(), BASE_SIN_PROYECTOS);
});

test('si la instancia no tiene base, se queda sin base y sin avisar', async (t) => {
  avisosDelRegistro(t);
  const avisos = [];
  const baseAsignada = crearBaseAsignada(async (base) => { avisos.push(base); });
  await crearCargarBaseAsignada(plataformaFalsa(), autenticacionFalsa(SESIONES), baseAsignada, sinRevisar)(SESION_AGENTE.token);
  assert.deepEqual([avisos, baseAsignada.actual()], [[], null]);
});

test('si entra quien gestiona Personas, revisa además las claves de todo el equipo con su JWT, sin esperar, y deja cada problema en el registro', async (t) => {
  const registro = avisosDelRegistro(t);
  const freno = Promise.withResolvers();
  const revisadas = [];
  const baseAsignada = crearBaseAsignada(async () => {});
  const revisarClaves = (jwt) => { revisadas.push(jwt); return freno.promise; };
  await crearCargarBaseAsignada(plataformaFalsa({ asignado: FILAS_ASIGNADAS }), autenticacionFalsa(SESIONES), baseAsignada, revisarClaves)(SESION_GESTORA.token);
  assert.deepEqual([revisadas, baseAsignada.actual(), registro()], [[SESION_GESTORA.accessToken], BASE_ASIGNADA, []]);
  freno.resolve(['la base no responde', 'otra']);
  await otraVuelta();
  assert.deepEqual(registro(), ['[sia] clave de poder de una persona: la base no responde', '[sia] clave de poder de una persona: otra']);
});

test('si revisar las claves falla, lo deja en el registro y la base queda cargada', async (t) => {
  const registro = avisosDelRegistro(t);
  const baseAsignada = crearBaseAsignada(async () => {});
  await crearCargarBaseAsignada(plataformaFalsa({ asignado: FILAS_ASIGNADAS }), autenticacionFalsa(SESIONES), baseAsignada, async () => { throw new Error('la instancia no responde'); })(SESION_GESTORA.token);
  await otraVuelta();
  assert.deepEqual([baseAsignada.actual(), registro()], [BASE_ASIGNADA, ['[sia] no se pudieron revisar las claves de las personas: la instancia no responde']]);
});

test('si entra quien no gestiona Personas, no revisa las claves', async (t) => {
  avisosDelRegistro(t);
  const revisadas = [];
  await crearCargarBaseAsignada(plataformaFalsa(), autenticacionFalsa(SESIONES), crearBaseAsignada(async () => {}), async (jwt) => { revisadas.push(jwt); return []; })(SESION_AGENTE.token);
  assert.deepEqual(revisadas, []);
});

for (const token of [undefined, '', 'token-que-no-es-de-nadie']) {
  test(`sin una sesión válida no hace nada: ${JSON.stringify(token)}`, async (t) => {
    const registro = avisosDelRegistro(t);
    const plataforma = plataformaFalsa({ asignado: FILAS_ASIGNADAS });
    const baseAsignada = crearBaseAsignada(async () => {});
    await crearCargarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada, sinRevisar)(token);
    assert.deepEqual([plataforma.llamadas, baseAsignada.actual(), registro()], [[], null, []]);
  });
}

test('si no se puede cargar, lo deja en el registro y no rompe nada', async (t) => {
  const registro = avisosDelRegistro(t);
  const baseAsignada = crearBaseAsignada(async () => {});
  const plataforma = plataformaFalsa({ falla: { platform_my_knowledge: new Error('la instancia no responde') } });
  await crearCargarBaseAsignada(plataforma, autenticacionFalsa(SESIONES), baseAsignada, sinRevisar)(SESION_AGENTE.token);
  assert.deepEqual([baseAsignada.actual(), registro()], [null, ['[sia] no se pudo cargar el conocimiento asignado: la instancia no responde']]);
});
