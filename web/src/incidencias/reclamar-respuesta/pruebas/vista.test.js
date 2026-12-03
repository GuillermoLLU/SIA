import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';

test('la ventana: su issue (escapada), qué se reclama, el aviso de que aún no llega a Remedy y el botón encendido', () => {
  const html = formularioHtml('INC<1>');
  assert.match(html, /^<form class="iss-act-form" data-act-form="chase" novalidate>\s*<header><h3>Reclamar respuesta<\/h3><span>INC&lt;1&gt;<\/span><\/header>/);
  assert.match(html, /<label class="iss-field" for="iss-f-message"><span>Qué le reclamas<\/span><textarea id="iss-f-message" name="message" rows="5" data-marca="lo-que-se-reclama"><\/textarea><\/label>\s*<p class="iss-act-note">Aún no se envía a Remedy: irá por SIGLO cuando lo conectemos\.<\/p>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-de-la-reclamacion" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="reclamar">Reclamar<\/button><\/footer>/);
  assert.doesNotMatch(html, /disabled/);
});
