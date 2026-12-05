import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fasesDeLasAbiertas } from '../ayudantes-abiertas.js';
import { fasesDeLasResueltas } from '../ayudantes-resueltas.js';
import { modeloDePrueba } from './ayudantes.js';
import { JIRA_RESUELTO, OTRAS_ESPERAS, SIN_ESTADOS, SIN_JIRA_NI_ESTADOS, SIN_TES_NI_TSR, TODAS } from './constantes.js';

test('las resueltas: las escaladas con sus tres tiempos de Jira y su THesc por estados, y las demás fuera con su motivo; sin escalar, sus estados suman su TTR', () => {
  assert.deepEqual(fasesDeLasResueltas(modeloDePrueba(), TODAS), { esc: { n: 1, out: { previous: 1, bad: 1, jiraOpen: 1, early: 1, none: 1 }, seg: [5, 15, 0, 2010, 970] }, plain: { n: 2, seg: [5, 25, 0, 0] } });
});

test('las abiertas: lo escalado hasta hoy y lo de desde la última modificación, en el estado en que siguen', () => {
  assert.deepEqual(fasesDeLasAbiertas(modeloDePrueba(), TODAS), { esc: { n: 1, out: { previous: 1, bad: 1, jiraOpen: 0, early: 0, none: 1 }, seg: [100, 0, 0, 3900, 40] }, plain: { n: 3, seg: [15680 / 3, 450, 850 / 3, 40] } });
});

test('sin ninguna: las medias, sin dato', () => {
  assert.deepEqual([fasesDeLasResueltas(modeloDePrueba(), []).plain, fasesDeLasAbiertas(modeloDePrueba(), []).esc.seg], [{ n: 0, seg: [null, null, null, null] }, [null, null, null, null, null]]);
});

test('con unos datos de antes, sin los tiempos de Jira, el THesc por estados ni la última modificación: las escaladas, fuera; lo de desde la última modificación, nada', () => {
  const m = modeloDePrueba({ columnas: SIN_JIRA_NI_ESTADOS });
  assert.deepEqual(fasesDeLasResueltas(m, TODAS).esc, { n: 0, out: { previous: 0, bad: 1, jiraOpen: 1, early: 1, none: 3 }, seg: [null, null, null, null, null] });
  assert.deepEqual(fasesDeLasAbiertas(m, TODAS), { esc: { n: 0, out: { previous: 0, bad: 1, jiraOpen: 0, early: 0, none: 3 }, seg: [null, null, null, null, null] }, plain: { n: 3, seg: [(4830 + 5760 + 6590) / 3, 350 / 3, 350 / 3, 40] } });
});

test('una escalada abierta con su Jira ya resuelto: lo escalado, hasta su resolución; y lo de desde la última modificación, en otras esperas si sigue en ellas', () => {
  assert.deepEqual(fasesDeLasAbiertas(modeloDePrueba({ columnas: JIRA_RESUELTO }), TODAS).esc.seg, [100, 0, 0, 500, 40]);
  assert.deepEqual(fasesDeLasAbiertas(modeloDePrueba({ situacion: OTRAS_ESPERAS }), TODAS).plain.seg, [15680 / 3, 350 / 3, 850 / 3, 1120 / 3]);
});

test('sin el THesc por estados, todo lo de antes de escalar va a la cola; sin el Jira resuelto ni lo de después, lo escalado llega hasta hoy', () => {
  assert.deepEqual(fasesDeLasResueltas(modeloDePrueba({ columnas: SIN_ESTADOS }), TODAS).esc.seg, [30, 0, 0, 2000, 970]);
  assert.deepEqual(fasesDeLasAbiertas(modeloDePrueba({ columnas: SIN_TES_NI_TSR }), TODAS).esc.seg, [100, 0, 0, 3900, 0]);
});

