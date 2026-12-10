import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asentar } from '../../../ui/pruebas/ayudantes-dom.js';
import { abrirLaVistaPrevia, cargarElMarco, conEscritorio, conImpresora, pieza, pulsar } from './ayudantes.js';
import { GUARDADO, SIN_DISCO } from './constantes.js';

test('en el navegador, Exportar PDF imprime el marco de la vista previa; con un doble clic, una sola vez', async (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  await cargarElMarco(t);
  const impresiones = conImpresora();
  pulsar(pieza('exportar-el-pdf'), 1);
  pulsar(pieza('exportar-el-pdf'), 2);
  assert.deepEqual([impresiones, Boolean(pieza('vista-previa'))], [['foco', 'impreso'], true]);
});

test('en la app de escritorio, lo guarda con su título, avisa de dónde y cierra la vista previa', async (t) => {
  const avisos = abrirLaVistaPrevia(t, ['resumen']);
  const guardados = conEscritorio({ path: GUARDADO });
  await cargarElMarco(t);
  pulsar(pieza('exportar-el-pdf'), 1);
  await asentar();
  assert.deepEqual([guardados, avisos, Boolean(pieza('vista-previa'))], [['Indra: resumen'], [`Informe guardado en ${GUARDADO}.`], false]);
});

test('en la app de escritorio, si no se puede guardar avisa del fallo y la vista previa sigue abierta', async (t) => {
  const avisos = abrirLaVistaPrevia(t, ['resumen']);
  conEscritorio({ error: SIN_DISCO });
  await cargarElMarco(t);
  pulsar(pieza('exportar-el-pdf'), 1);
  await asentar();
  assert.deepEqual([avisos, Boolean(pieza('vista-previa'))], [[`No se pudo guardar el PDF: ${SIN_DISCO}`], true]);
});

test('en la app de escritorio, si se cancela no avisa y la vista previa sigue abierta', async (t) => {
  const avisos = abrirLaVistaPrevia(t, ['resumen']);
  conEscritorio({ canceled: true });
  await cargarElMarco(t);
  pulsar(pieza('exportar-el-pdf'), 1);
  await asentar();
  assert.deepEqual([avisos, Boolean(pieza('vista-previa'))], [[], true]);
});

test('en la app de escritorio, mientras guarda, pulsar otra vez no guarda otra vez', async (t) => {
  abrirLaVistaPrevia(t, ['resumen']);
  const guardados = conEscritorio({ canceled: true });
  await cargarElMarco(t);
  pulsar(pieza('exportar-el-pdf'), 1);
  pulsar(pieza('exportar-el-pdf'), 1);
  await asentar();
  assert.equal(guardados.length, 1);
});
