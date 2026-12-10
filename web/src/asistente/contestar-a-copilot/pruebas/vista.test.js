import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tarjetaHtml } from '../ayudantes-vista.js';
import { FILA, FILA_DEL_PLAN } from './constantes.js';

test('la pregunta lleva sus opciones y «Ninguna»', () => {
  assert.equal(tarjetaHtml(FILA), '<div class="cv-ask" data-marca="pregunta-de-copilot"><div class="cv-ask-title">Copilot te pregunta</div><p class="cv-q-text">¿Dices &quot;té&quot;?</p><div class="cv-opts"><button type="button" class="cv-opt" data-marca="opcion-de-copilot" data-opcion="0"><strong>Sí</strong></button><button type="button" class="cv-opt" data-marca="opcion-de-copilot" data-opcion="1"><strong>No &lt;b&gt;</strong></button></div><div class="cv-ask-foot"><button type="button" class="cv-ask-deny" data-marca="ninguna-opcion" data-ninguna title="Descartar las opciones: Copilot espera a lo que escribas">Ninguna</button><span class="cv-ask-hint">o escribe abajo lo que prefieras</span></div></div>');
});

test('contestada, dice la respuesta y deja el detalle plegado, sin botones', () => {
  assert.equal(tarjetaHtml({ ...FILA, hecha: true, resultado: '"¿Dices "té"?"="No <b>"' }), '<div class="cv-ask done" data-marca="contestada"><div class="cv-ask-title">Contestado</div><ul class="cv-answers"><li><span>¿Dices &quot;té&quot;?</span><b>→</b><strong data-marca="respuesta-dada">No &lt;b&gt;</strong></li></ul>\n    <details class="cv-ask-more"><summary>Ver detalle</summary><p class="cv-q-text">¿Dices &quot;té&quot;?</p><div class="cv-opts"><div class="cv-opt static"><strong>Sí</strong></div><div class="cv-opt static"><strong>No &lt;b&gt;</strong></div></div></details></div>');
});

test('descartada, lo dice sin la respuesta', () => {
  assert.match(tarjetaHtml({ ...FILA, hecha: true, resultado: '[Request interrupted by user]' }), /^<div class="cv-ask done" data-marca="contestada"><div class="cv-ask-title">Descartada<\/div><div class="cv-ask-answer">Sin elegir ninguna opción\.<\/div>\n/);
});

test('el plan que Copilot espera se aprueba o se rechaza', () => {
  assert.equal(tarjetaHtml(FILA_DEL_PLAN), '<div class="cv-ask" data-marca="plan-de-copilot"><div class="cv-ask-title">Copilot te propone un plan</div><div class="cv-plan cv-md"><h1>Plan</h1>\n</div><div class="cv-ask-foot"><button type="button" class="cv-ask-send" data-marca="aprobar-el-plan" data-decide="si">Aprobar</button><button type="button" class="cv-ask-deny" data-marca="rechazar-el-plan" data-decide="no">Rechazar</button></div></div>');
});

test('el plan que aún no espera va sin botones', () => {
  assert.equal(tarjetaHtml({ ...FILA_DEL_PLAN, pedida: false }).endsWith('<h1>Plan</h1>\n</div></div>'), true);
});

test('el plan decidido dice qué y deja el plan plegado', () => {
  assert.equal(tarjetaHtml({ ...FILA_DEL_PLAN, hecha: true, resultado: 'Aprobado <b>.' }), '<div class="cv-ask done" data-marca="contestada"><div class="cv-ask-title">Contestado</div><div class="cv-ask-answer">Aprobado &lt;b&gt;.</div>\n    <details class="cv-ask-more"><summary>Ver detalle</summary><div class="cv-plan cv-md"><h1>Plan</h1>\n</div></details></div>');
});
