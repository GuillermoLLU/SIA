import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filaHtml } from '../ayudantes-vista.js';
import { planDe } from './ayudantes.js';

test('lo de la persona lleva sus adjuntos, las imágenes a la vista, y lo que escribió', () => {
  assert.equal(filaHtml({ apiBase: '/api' }, { tipo: 'mio', texto: 'mira <b>', adjuntos: ['1-"a.png', '2-"b".pdf'], local: false }), '<div class="cv-user" data-marca="mensaje-mio"><div class="cv-bubble"><div class="cv-files"><a class="cv-file img" data-marca="imagen-enviada" href="/api/uploads/1-%22a.png" target="_blank" rel="noopener"><img src="/api/uploads/1-%22a.png" alt="1-&quot;a.png" loading="lazy"></a><a class="cv-file" data-marca="fichero-enviado" href="/api/uploads/2-%22b%22.pdf" target="_blank" rel="noopener">&quot;b&quot;.pdf</a></div><div class="cv-said">mira &lt;b&gt;</div></div></div>');
});

test('la dirección de un adjunto va escapada', () => {
  assert.match(filaHtml({ apiBase: '/a"b' }, { tipo: 'mio', texto: '', adjuntos: ['1-a.png'], local: false }), /href="\/a&quot;b\/uploads\/1-a\.png"/);
});

test('sin eco va apagado', () => {
  assert.equal(filaHtml({ apiBase: '/api' }, { tipo: 'mio', texto: 'hola', adjuntos: [], local: true }), '<div class="cv-user pending" data-marca="mensaje-sin-eco"><div class="cv-bubble"><div class="cv-said">hola</div></div></div>');
});

test('sin adjuntos ni texto, no los pinta', () => {
  assert.equal(filaHtml({ apiBase: '/api' }, { tipo: 'mio', texto: '', adjuntos: [], local: false }), '<div class="cv-user" data-marca="mensaje-mio"><div class="cv-bubble"></div></div>');
});

test('lo de Copilot va con su Markdown', () => {
  assert.equal(filaHtml({ apiBase: '/api' }, { tipo: 'texto', texto: '**a** <b>' }), '<div class="cv-text cv-md" data-marca="mensaje-de-copilot"><p><strong>a</strong> &lt;b&gt;</p>\n</div>');
});

test('una herramienta va plegada, con su detalle y su resultado', () => {
  assert.equal(filaHtml({ apiBase: '/api' }, { tipo: 'herramientas', herramientas: [{ resumen: '<r>', detalle: '<d>', resultado: '<s>', fallo: true, hecha: true }] }), '<div class="cv-tools"><details class="cv-tool error" data-marca="herramienta">\n  <summary data-marca="desplegar-herramienta"><span class="cv-state" data-done="true"></span><span class="cv-sum">&lt;r&gt;</span></summary>\n  <pre class="cv-detail">&lt;d&gt;</pre><pre class="cv-result" data-marca="resultado-de-la-herramienta">&lt;s&gt;</pre>\n</details></div>');
});

test('una herramienta en marcha va sin resultado', () => {
  assert.equal(filaHtml({ apiBase: '/api' }, { tipo: 'herramientas', herramientas: [{ resumen: 'r', detalle: 'd', resultado: '', fallo: false, hecha: false }] }), '<div class="cv-tools"><details class="cv-tool" data-marca="herramienta">\n  <summary data-marca="desplegar-herramienta"><span class="cv-state" data-done="false"></span><span class="cv-sum">r</span></summary>\n  <pre class="cv-detail">d</pre>\n</details></div>');
});

for (const [hechas, todas] of [[[true, true], true], [[true, false], false]]) {
  test(`varias con ${hechas} van juntas y ${todas ? 'acabadas' : 'en marcha'}`, () => {
    const html = filaHtml({ apiBase: '/api' }, { tipo: 'herramientas', herramientas: hechas.map((hecha) => ({ resumen: '<r>', detalle: 'd', resultado: '', fallo: false, hecha })) });
    assert.equal(html.startsWith(`<details class="cv-tools group" data-marca="varias-herramientas"><summary data-marca="desplegar-varias"><span class="cv-state" data-done="${todas}"></span><span class="cv-sum">2 pasos · &lt;r&gt;</span></summary><details class="cv-tool"`), true);
    assert.equal(html.match(/data-marca="herramienta"/g).length, 2);
  });
}

test('varias van seguidas', () => {
  const una = { resumen: 'r', detalle: 'd', resultado: '', fallo: false, hecha: true };
  assert.match(filaHtml({ apiBase: '/api' }, { tipo: 'herramientas', herramientas: [una, una] }), /<\/details><details class="cv-tool"/);
});

test('lo que no es suyo lo pinta su tarjeta', () => {
  assert.equal(filaHtml({ apiBase: '/api', tarjetas: { plan: { html: planDe } } }, { tipo: 'plan', plan: 'p' }), '<i>p</i>');
});
