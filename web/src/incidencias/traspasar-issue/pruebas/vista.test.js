import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formularioHtml } from '../ayudantes-vista.js';
import { COMPANEROS } from './constantes.js';

test('la ventana se abre en «A un compañero»: su selector a la vista, el de equipo oculto, el motivo y el botón encendido', () => {
  const html = formularioHtml('INC<1>', { companeros: COMPANEROS.slice(0, 2), nadie: 'Nadie' });
  assert.match(html, /^<form class="iss-act-form" data-act-form="transfer" novalidate>\s*<header><h3>Traspasar la issue<\/h3><span>INC&lt;1&gt;<\/span><\/header>\s*<input type="hidden" name="mode" value="person">/);
  assert.match(html, /<div class="tr-seg" role="group" aria-label="A quién se traspasa"><button type="button" data-transfer-mode="person" aria-pressed="true"><i><svg[^]*?<\/svg><\/i>A un compañero<\/button><button type="button" data-transfer-mode="team" aria-pressed="false"><i><svg[^]*?<\/svg><\/i>A otro equipo<\/button><\/div>/);
  assert.match(html, /<div class="iss-field" data-transfer-pane="person"><span>Compañero<\/span><div[^>]*data-pick[^]*?data-pick-opt="u1"[^>]*>Ana &lt;SGA&gt;<[^]*?data-pick-opt="u2"/);
  assert.match(html, /<div class="iss-field" data-transfer-pane="team" hidden><span>Equipo<\/span>/);
  assert.match(html, /<label class="iss-field" for="iss-f-comment"><span>Motivo<\/span><textarea id="iss-f-comment" name="comment" rows="5" data-marca="motivo-del-traspaso"><\/textarea><\/label>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-del-traspaso" hidden><\/p>\s*<footer><button type="button" class="lab-btn" data-act-cancel>Cancelar<\/button><button type="submit" class="lab-btn primary" data-marca="traspasar">Traspasar<\/button><\/footer>/);
  assert.doesNotMatch(html, /Aún no se envía a Remedy/);
});

test('los equipos, agrupados en el orden en que vienen, con su id', () => {
  const html = formularioHtml('INC1', { companeros: [], nadie: 'Nadie' });
  const equipo = html.slice(html.indexOf('data-transfer-pane="team"'));
  assert.deepEqual([...equipo.matchAll(/class="pick-group">([^<]+)</g)].map(([, grupo]) => grupo), ['Soporte', 'Otros equipos']);
  assert.deepEqual([...equipo.matchAll(/data-pick-opt="([^"]+)"/g)].map(([, id]) => id), ['ays-sga', 'ays-sisu', 'n1-indra', 'n1-tsys', 'teleco', 'sistemas', 'maestros', 'operaciones', 'mant']);
  assert.match(equipo, /Elige el equipo/);
});

test('sin compañeros que conozcan su origen: el selector apagado dice por qué', () => {
  assert.match(formularioHtml('INC1', { companeros: [], nadie: 'Nadie más tiene el conocimiento de SISU' }), /data-pick-btn[^>]*disabled[^>]*>.*Nadie más tiene el conocimiento de SISU/);
});
