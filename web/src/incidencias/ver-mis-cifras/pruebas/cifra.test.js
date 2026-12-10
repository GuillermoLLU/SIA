import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cifraHtml } from '../ayudantes-vista.js';

test('una cifra: su marca, su explicación al pasar el ratón y debajo, su nombre y su valor', () => {
  assert.equal(cifraHtml('cola', 'Cola', 7, 'sin coger'), '<div class="iss-kpi" data-marca="cola" title="sin coger"><span>Cola</span><b>7</b><small>sin coger</small></div>');
});

test('el valor cero va tal cual; vacío o ausente, sin nada; con símbolos, escapado', () => {
  assert.deepEqual([cifraHtml('m', 'N', 0, 'e'), cifraHtml('m', 'N', '', 'e'), cifraHtml('m', 'N', undefined, 'e'), cifraHtml('m', 'N', '<i>"&"</i>', 'e')].map((h) => h.match(/<b>(.*)<\/b>/)[1]), ['0', '', '', '&lt;i&gt;&quot;&amp;&quot;&lt;/i&gt;']);
});
