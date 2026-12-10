import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';

test('la ventana: su issue (escapada), el mensaje con su aviso de nota pública y el botón encendido; sin el aviso de Remedy', () => {
  const html = formularioHtml('INC<1>');
  assert.match(html, /^<form class="iss-act-form" data-act-form="contact" novalidate>\s*<header><h3>Contactar con el centro<\/h3><span>INC&lt;1&gt;<\/span><\/header>/);
  assert.match(html, /<label class="iss-field" for="iss-f-message"><span>Mensaje al centro<\/span><textarea id="iss-f-message" name="message" rows="7" data-marca="mensaje-al-centro"><\/textarea><small>Queda en Seguimiento como nota pública: la verá el centro\.<\/small><\/label>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-del-contacto" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="enviar-al-centro">Enviar al centro<\/button><\/footer>/);
  assert.doesNotMatch(html, /disabled|Aún no se envía a Remedy|iss-act-note/);
});
