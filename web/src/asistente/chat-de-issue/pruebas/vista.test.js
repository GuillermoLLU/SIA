import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acabadoHtml, ofertaHtml } from '../ayudantes-vista.js';

test('la oferta es un botón', () => {
  assert.equal(ofertaHtml(''), '<div class="issue-chat-go">\n    <button class="lab-btn primary issue-chat-start-go" data-marca="iniciar-resolucion">Iniciar resolución asistida por IA</button>\n    \n  </div>');
});

test('con un problema, el botón va apagado y el motivo debajo', () => {
  assert.equal(ofertaHtml('Copilot <no> está'), '<div class="issue-chat-go">\n    <button class="lab-btn primary issue-chat-start-go" data-marca="iniciar-resolucion" disabled>Iniciar resolución asistida por IA</button>\n    <p class="issue-chat-hint" data-marca="problema-del-chat-de-la-issue">Copilot &lt;no&gt; está</p>\n  </div>');
});

test('acabado, dice por qué y ofrece otra', () => {
  assert.equal(acabadoHtml('Se <ha> cerrado'), '<p class="issue-chat-note" data-marca="aviso-del-chat-de-la-issue">Se &lt;ha&gt; cerrado</p><button class="lab-btn primary" data-marca="iniciar-otra">Iniciar otra resolución asistida</button>');
});
