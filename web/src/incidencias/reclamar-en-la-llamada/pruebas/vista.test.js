import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ventanaHtml } from '../ayudantes-vista.js';
import { ISSUE } from './constantes.js';

test('la ventana dice a quién se reclama y de qué issue, escapado, dónde irá con su Jira, el campo vacío y Enviar apagado diciendo qué falta', () => {
  const html = ventanaHtml({ ...ISSUE, id: '<b>INC1</b>', vendorTicket: 'TEC: <i>X-1</i>' });
  assert.match(html, /<form class="iss-act-form" data-marca="formulario-de-reclamar-en-la-llamada" novalidate>\s*<header><h3>Reclamar a Proveedor<\/h3><span>&lt;b&gt;INC1&lt;\/b&gt;<\/span><\/header>/);
  assert.match(html, /<p class="rl-donde">Actualizará el Jira <span class="iss-code">TEC: &lt;i&gt;X-1&lt;\/i&gt;<\/span> y dejará una nota en el histórico de Remedy\.<\/p>/);
  assert.match(html, /<textarea[^>]*data-marca="lo-que-se-reclama-en-la-llamada"><\/textarea>/);
  assert.match(html, /<span class="rl-falta" data-marca="falta-para-reclamar">Falta: qué le reclamas\.<\/span><button type="button" class="lab-btn" data-marca="cancelar-la-reclamacion">Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="enviar-la-reclamacion" disabled>Enviar reclamación<\/button>/);
});

test('sin ticket de Jira la ventana no enseña ninguno', () => {
  for (const vendorTicket of ['', undefined]) assert.match(ventanaHtml({ ...ISSUE, vendorTicket }), /<p class="rl-donde">Actualizará el Jira y dejará una nota/, String(vendorTicket));
});
