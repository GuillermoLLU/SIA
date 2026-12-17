import { test } from 'node:test';
import assert from 'node:assert/strict';
import { porFueraHtml } from '../ayudantes-vista-fuera.js';

test('el panel de escalado por fuera: Volver, el título, la issue escapada, sus tres campos vacíos con la nota opcional y Registrar en Remedy', () => {
  const html = porFueraHtml('<b>INC1</b>');
  assert.match(html, /data-marca="volver-del-escalado-por-fuera">[^]*Volver<\/button>\s*<h3 data-marca="titulo-del-escalado-por-fuera">Escalado por fuera<\/h3>\s*<b class="iss-mono">&lt;b&gt;INC1&lt;\/b&gt;<\/b>/);
  assert.match(html, /<span>Plataforma usada para escalar<\/span><input[^>]*data-marca="plataforma-del-escalado-por-fuera" \/>/);
  assert.match(html, /<span>Enlace o ticket del escalado<\/span><input[^>]*data-marca="enlace-del-escalado-por-fuera" \/>/);
  assert.match(html, /<span>Nota <small>\(opcional\)<\/small><\/span><textarea[^>]*data-marca="nota-del-escalado-por-fuera"><\/textarea>/);
  assert.match(html, /<p class="iss-act-err" data-marca="error-del-escalado-por-fuera" hidden><\/p>/);
  assert.match(html, /data-marca="registrar-el-escalado-por-fuera">Registrar en Remedy<\/button>/);
  assert.doesNotMatch(html, / name="/);
});
