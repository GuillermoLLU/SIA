import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';

test('la ventana: su issue (escapada), qué se reclama con el mensaje de serie, lo que se hace con él y el botón encendido', () => {
  const html = formularioHtml('INC<1>');
  assert.match(html, /^<form class="iss-act-form" data-act-form="chase" novalidate>\s*<header><h3>Reclamar respuesta<\/h3><span>INC&lt;1&gt;<\/span><\/header>/);
  assert.match(html, /<label class="iss-field" for="iss-f-message"><span>Qué le reclamas<\/span><textarea id="iss-f-message" name="message" rows="5" data-marca="lo-que-se-reclama">Hola,\n\n¿Hay alguna novedad con respecto a esta incidencia\? ¿Nos podríais actualizar\?\n\nGracias<\/textarea><\/label>\s*<p class="iss-act-note">Queda como nota en Seguimiento y en Remedy; con el Sandbox, también como comentario en su Jira\.<\/p>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-de-la-reclamacion" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="reclamar">Reclamar<\/button><\/footer>/);
  assert.doesNotMatch(html, /disabled/);
});
