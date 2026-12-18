import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloqueadoHtml, formularioHtml, marcaHecha, medidorHtml, referenciaHtml } from '../ayudantes-vista.js';
import { aHtml, fichaHtml, muelleHtml } from '../ayudantes-vista-imagenes.js';
import { cargandoHtml, extrasHtml, fasesDeCierreHtml, fasesHtml, informeHtml, motivosHtml, panelDeGenerar, pdfHtml, productoHtml, resumenHtml, selectorDeCategoria } from '../ayudantes-vista-informe.js';
import { BLOQUEADO, CATEGORIAS, CIERRE, COMPROBADO, CON_RESOLUCION, DIEZ, GUARDADO, IMAGENES, MITAD, MOTIVOS, PRODUCTO, RESOLUCION } from './constantes.js';

test('la ventana: título, identificador (enlace al ticket si lo hay, escapado), los pasos agrupados y solo el primero a la vista', () => {
  const html = formularioHtml({ id: 'INC<1>', comprobado: COMPROBADO, cierre: CIERRE, guardado: null, enlace: null });
  assert.match(html, /^<form class="iss-act-form rv" data-act-form="resolve" data-step="1" novalidate>\s*<header class="rv-head"><h3>Resolver incidencia<\/h3><span class="rv-id">INC&lt;1&gt;<\/span><\/header>/);
  assert.match(html, /<ol class="rv-steps"><li data-step-mark="1" aria-current="step"><i>1<\/i><span>Nota interna<\/span><\/li><li class="rv-steps-group"><ol><li data-step-mark="2"><i>2<\/i><span>Causa<\/span><\/li><li data-step-mark="3"><i>3<\/i><span>Solución<\/span><\/li><li data-step-mark="4"><i>4<\/i><span>Prevención<\/span><\/li><\/ol><b>Mensaje al centro<\/b><\/li><li class="rv-steps-link"><\/li><li data-step-mark="5" class="last"><i>5<\/i><span>Informe<\/span><\/li><\/ol>/);
  assert.match(html, /<input type="hidden" name="step" value="1" \/>/);
  assert.match(html, /<section class="rv-step" data-rstep="1">\s*<div class="rv-cap"><b>Nota interna de resolución<\/b><\/div>/);
  assert.deepEqual([...html.matchAll(/data-rstep="(\d)"( hidden)?/g)].map(([, n, oculto]) => [n, Boolean(oculto)]), [['1', false], ['2', true], ['3', true], ['4', true], ['5', true]]);
  assert.match(html, /<small class="iss-autosave" data-autosave>El borrador se guarda solo mientras escribes<\/small>/);
  assert.match(html, /<button type="button" class="lab-btn primary rv-next" data-step-next>Causa<\/button>/);
  assert.match(referenciaHtml('INC<1>', 'https://r/x?a=1&b="2"'), /^<a class="rv-id" href="https:\/\/r\/x\?a=1&amp;b=&quot;2&quot;" target="_blank" rel="noopener" title="Abrir el ticket">INC&lt;1&gt;<\/a>$/);
});

test('cada pregunta parte de lo que propone Remedy o de lo guardado, escapado, con su barra y las imágenes que nombra', () => {
  const nueva = formularioHtml({ id: 'INC1', comprobado: COMPROBADO, cierre: CIERRE, guardado: null, enlace: null });
  assert.match(nueva, /data-ed="what" role="textbox" aria-multiline="true">Cola &lt;llena&gt;<\/div><input type="hidden" name="what" value="Cola &lt;llena&gt;" \/><div class="rv-meter" data-meter="what" data-level="low"/);
  assert.match(nueva, /data-ed="how" role="textbox" aria-multiline="true"><\/div><input type="hidden" name="how" value="" \/>/);
  assert.match(nueva, /data-ed="note" role="textbox" aria-multiline="true"><\/div>/);
  const guardada = formularioHtml({ id: 'INC1', comprobado: COMPROBADO, cierre: CIERRE, guardado: GUARDADO, enlace: null });
  assert.match(guardada, /data-ed="what"[^>]*>Lo mío <span class="rv-chip" contenteditable="false" draggable="true" data-n="2">\[imagen2\]<\/span><\/div>/);
  assert.match(guardada, /data-rstep="2" hidden>[\s\S]*?<aside class="rv-dock" data-images data-for="what">[\s\S]*?data-img="2"[\s\S]*?<\/aside>/);
  assert.doesNotMatch(guardada.match(/data-rstep="2" hidden>[\s\S]*?<\/aside>/)[0], /data-img="1"/);
  assert.match(guardada.match(/data-rstep="1">[\s\S]*?<\/aside>/)[0], /data-img="1"[\s\S]*data-img="2"/);
  assert.match(guardada, /Borrador guardado \d\d\/10 \d\d:20/);
});

test('con la nota de resolución ya en Remedy: se parte de ella con su marca; si el borrador la cambió, la marca pasa a restaurar', () => {
  const sinCambios = formularioHtml({ id: 'INC1', comprobado: CON_RESOLUCION, cierre: CIERRE, guardado: null, enlace: null });
  assert.match(sinCambios, /<b>Nota interna de resolución<\/b><button type="button" class="rv-done" data-restore-note data-original="Se libera" disabled>/);
  assert.match(sinCambios, /data-ed="note"[^>]*>Se libera<\/div>/);
  const cambiada = formularioHtml({ id: 'INC1', comprobado: CON_RESOLUCION, cierre: CIERRE, guardado: GUARDADO, enlace: null });
  assert.match(cambiada, /class="rv-done changed" data-restore-note data-original="Se libera"><span/);
  assert.equal(marcaHecha({ at: '2026-10-28 11:40', who: 'A<b>', text: 'x"y' }, false), '<button type="button" class="rv-done" data-restore-note data-original="x&quot;y" disabled><span data-done><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Se completó el 28/10 11:40 por A&lt;b&gt;</span><span data-restore><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 0 3-7.3L3 8"/></svg>Restaurar la nota de A&lt;b&gt;</span></button>');
  assert.match(marcaHecha(RESOLUCION, true), /^<button type="button" class="rv-done changed" data-restore-note data-original="Se libera"><span data-done>/);
});

test('el informe: los avisos solo si los hay, el panel, el proceso escondido y el pie', () => {
  assert.match(formularioHtml({ id: 'INC1', comprobado: CON_RESOLUCION, cierre: CIERRE, guardado: null, enlace: null }), /<ul class="rv-warn" data-warn hidden><li>Tiene el ticket de proveedor SISUPAC-1: avisa de que se ha resuelto.<\/li><\/ul>/);
  const html = formularioHtml({ id: 'INC1', comprobado: { ...COMPROBADO, warnings: [] }, cierre: CIERRE, guardado: null, enlace: null });
  assert.doesNotMatch(html, /rv-warn/);
  assert.match(html, /<section class="rv-step rv-step-one" data-rstep="5" hidden>\s*<div class="rv-cap rv-cap-center" data-gen-cap hidden><b data-gen-title><\/b><em data-gen-state hidden><\/em><\/div>/);
  assert.match(html, /<div class="ld" data-loader hidden>/);
  assert.match(cargandoHtml(), /^<div class="ld" data-loader hidden>[\s\S]*Redactando el informe/);
  assert.match(formularioHtml({ id: 'INC1', comprobado: { ...COMPROBADO, warnings: ['<b>'] }, cierre: CIERRE, guardado: null, enlace: null }), /<li>&lt;b&gt;<\/li>/);
});

test('el panel de preparar: el idioma (el del borrador o español), la categoría con búsqueda y otros archivos', () => {
  const nuevo = panelDeGenerar(CIERRE, null);
  assert.match(nuevo, /value="es" checked \/><span>Español<\/span><\/label><label><input type="radio" name="lang" value="en" \/><span>English<\/span>/);
  assert.match(panelDeGenerar(CIERRE, GUARDADO), /value="es" \/><span>Español<\/span><\/label><label><input type="radio" name="lang" value="en" checked \/>/);
  assert.match(nuevo, /<label class="rv-gen-files"><input type="file" multiple data-extra \/>/);
  assert.match(selectorDeCategoria(CATEGORIAS, null), /<input type="hidden" name="category" value="" \/>[\s\S]*placeholder="Busca o elige la categoría" value="" \/>/);
  const elegida = selectorDeCategoria(CATEGORIAS, { category: 'usuarios' });
  assert.match(elegida, /<input type="hidden" name="category" value="usuarios" \/>[\s\S]*value="Usuarios &lt;x&gt;" \/>/);
  assert.match(elegida, /<ul class="pick-list" id="rv-cat-list" role="listbox" hidden><li role="option" data-pick-opt="bug" aria-selected="false">Bug del sistema<\/li><li role="option" data-pick-opt="operativa" aria-selected="false">Error operativa<\/li><li role="option" data-pick-opt="usuarios" aria-selected="true">Usuarios &lt;x&gt;<\/li><li class="rv-catbox-none" role="presentation" hidden>Ninguna categoría coincide<\/li><\/ul>/);
  assert.match(selectorDeCategoria([{ id: 'a"b', label: 'A' }], { category: 'a"b' }), /name="category" value="a&quot;b"[\s\S]*data-pick-opt="a&quot;b" aria-selected="true"/);
});

test('sin las notas del método: el aviso con lo que hay, lo que falta (sin la resolución) y el chat', () => {
  const html = bloqueadoHtml('INC<1>', BLOQUEADO);
  assert.match(html, /^<div class="rb" role="alertdialog" aria-labelledby="rb-title">[\s\S]*<h3 id="rb-title">Aún no se puede resolver<\/h3>\s*<p><b>INC&lt;1&gt;<\/b><\/p>/);
  assert.match(html, /<li class="no"><i><svg[^>]*><path d="M7 7l10 10M17 7L7 17"\/><\/svg><\/i><span>Situación inicial<\/span><small>Falta<\/small><\/li><li class="ok"><i><svg[^>]*><path d="M5 12.5l4.5 4.5L19 7.5"\/><\/svg><\/i><span>Diagnóstico<\/span><small>28\/10 11:05 · ANA<\/small><\/li><\/ul>/);
  assert.doesNotMatch(html, /Resolución/);
  assert.match(html, /<button type="button" class="lab-btn primary" data-resolve-chat>Completar con ayuda de la IA<\/button>/);
  assert.match(bloqueadoHtml('INC1', { notes: [{ key: 'x', label: 'X', note: { at: '2026-10-28 10:00', who: '<i>', text: '' } }] }), /<small>28\/10 10:00 · &lt;i&gt;<\/small>/);
});

test('la barra: cuánto cuenta lo escrito, para cada campo', () => {
  assert.equal(medidorHtml('x'.repeat(125), 'what'), '<div class="rv-meter" data-meter="what" data-level="good" aria-hidden="true"><div class="rv-meter-bar"><i style="width:50%"></i></div><span>Bien</span></div>');
  assert.equal(medidorHtml('', 'note'), '<div class="rv-meter" data-meter="note" data-level="low" aria-hidden="true"><div class="rv-meter-bar"><i style="width:0%"></i></div><span>Sin escribir</span></div>');
});

test('el texto del editor: escapado y cada [imagenN] como su ficha', () => {
  assert.equal(aHtml('a<b> [imagen2] [imagenx]'), 'a&lt;b&gt; <span class="rv-chip" contenteditable="false" draggable="true" data-n="2">[imagen2]</span> [imagenx]');
  assert.equal(fichaHtml(7), '<span class="rv-chip" contenteditable="false" draggable="true" data-n="7">[imagen7]</span>');
});

test('el muelle: miniatura si la hay o la espera, su [imagenN], quitar, y el hueco de añadir hasta el tope', () => {
  const html = muelleHtml(IMAGENES, 'what', 2);
  assert.match(html, /^<aside class="rv-dock" data-images data-for="what">\s*<p class="rv-dock-hint">Suelta aquí las imágenes<\/p>/);
  assert.match(html, /<figure class="rv-img" draggable="true" data-img="1" title="cola&lt;1&gt;\.png · 2 KB\. Arrástrala al texto para colocarla"><img src="blob:x" alt="" \/><figcaption>\[imagen1\]<\/figcaption><button type="button" class="rv-img-x" data-img-drop="1" aria-label="Quitar \[imagen1\]">×<\/button><\/figure>/);
  assert.match(html, /data-img="2" title="b\.png · 3,0 MB\.[^"]*"><span class="rv-img-wait"><\/span>/);
  assert.match(html, /<label class="rv-dock-add"><input type="file" accept="image\/\*" multiple data-file data-for="what" \/><svg[\s\S]*?<\/svg><span>Otra imagen<\/span><small>Pulsa, pega o arrastra<\/small><\/label>/);
  assert.match(muelleHtml([], null, 0), /^<aside class="rv-dock" data-images>[\s\S]*multiple data-file \/><svg[\s\S]*<span>Imágenes<\/span>/);
  assert.doesNotMatch(muelleHtml([], 'how', 10), /rv-dock-add/);
  assert.match(muelleHtml([], 'how', 9), /rv-dock-add/);
  assert.equal((muelleHtml(DIEZ, null, 10).match(/class="rv-img"/g) ?? []).length, 10);
  assert.match(muelleHtml([{ n: 1, name: 'a', size: 1, url: 'x"y' }], null, 1), /<img src="x&quot;y"/);
});

test('el resumen: cada paso con su extracto escapado, cuánto cuenta y sus imágenes; lleva a su paso', () => {
  const html = resumenHtml({ ...MITAD, prevent: '<b>p</b> [imagen1]' });
  assert.match(html, /^<li><button type="button" data-go="1" title="Volver a Nota interna"><span class="rv-sum-h"><b>Nota interna<\/b><em data-level="good">Bien<\/em><\/span><span class="rv-sum-x">n{179}…<\/span><\/button><\/li>/);
  assert.match(html, /data-go="3" title="Volver a Solución"><span class="rv-sum-h"><b>Solución<\/b><em data-level="low">Muy corta<\/em><small><svg[\s\S]*?<\/svg>2 imágenes<\/small><\/span>/);
  assert.match(html, /<small><svg[\s\S]*?<\/svg>1 imagen<\/small><\/span><span class="rv-sum-x">&lt;b&gt;p&lt;\/b&gt;<\/span>/);
});

test('las fases: las de redactar (unificar solo con archivos) y las de cerrar', () => {
  assert.equal(fasesHtml(false), '<li data-phase="read"><i></i>Leyendo todo lo que has escrito</li><li data-phase="improve"><i></i>Formateando y mejorando respuestas</li><li data-phase="draft"><i></i>Preparando el borrador</li>');
  assert.match(fasesHtml(true), /<li data-phase="files"><i><\/i>Unificando archivos<\/li>/);
  assert.equal(fasesDeCierreHtml(), '<li data-phase="upload"><i></i>Subiendo el informe</li><li data-phase="rag"><i></i>Actualizando el conocimiento</li><li data-phase="close"><i></i>Cerrando la incidencia</li>');
});

test('el borrador del informe: el mensaje en su idioma, retocable solo como texto, el PDF y el adjunto con las imágenes', () => {
  const html = informeHtml(IMAGENES, { idioma: 'es', hora: 15, id: 'INC<1>' });
  assert.match(html, /^<div class="rv-rtools"><small data-rep-hint>Puedes retocar el texto antes de resolver<\/small><button type="button" class="rv-link" data-rep-restore hidden><svg[\s\S]*?<\/svg>Volver al texto de la IA<\/button><button type="button" class="lab-btn rv-pdf" data-pdf><svg[\s\S]*?<\/svg>Descargar PDF<\/button><\/div>/);
  assert.match(html, /<div class="rv-rep-edit" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Mensaje al centro" data-rep-text>\s*<p>Buenas tardes:<\/p>\s*<h5>Qué ha ocurrido<\/h5><p>Curabitur[^<]*<\/p>\s*<h5>Cómo se ha resuelto<\/h5><p>Sed dictum[^<]*<\/p>\s*<h5>Qué se hará para que no se repita<\/h5><p>Lorem ipsum[^<]*<\/p>\s*<p>Un saludo\.<\/p>/);
  assert.match(html, /<div class="rv-rep-att"><i><svg[\s\S]*?<\/svg><\/i><div><b>adjuntos_INC&lt;1&gt;\.zip<\/b><small>Adjunto · 2 imágenes · 3,0 MB<\/small><\/div><\/div>/);
  assert.match(informeHtml(IMAGENES.slice(0, 1), { idioma: 'en', hora: 8, id: 'INC1' }), /<p>Good morning,<\/p>[\s\S]*<h5>What happened<\/h5>[\s\S]*<p>Kind regards\.<\/p>[\s\S]*<small>Attachment · 1 image · 2 KB<\/small>/);
  assert.match(informeHtml(DIEZ.slice(0, 2), { idioma: 'en', hora: 8, id: 'INC1' }), /Attachment · 2 images · 1 KB/);
  assert.doesNotMatch(informeHtml([], { idioma: 'es', hora: 9, id: 'INC1' }), /rv-rep-att/);
});

test('otros archivos, con su peso y quitar; y el PDF con su título escapado', () => {
  assert.equal(extrasHtml([{ name: 'in<f>.zip', size: 3000 }]), '<li><span>in&lt;f&gt;.zip</span><small>3 KB</small><button type="button" class="rv-img-x" data-extra-drop="0" aria-label="Quitar in&lt;f&gt;.zip">×</button></li>');
  assert.match(extrasHtml([{ name: 'a', size: 1 }, { name: 'b', size: 1 }]), /data-extra-drop="1"/);
  assert.match(pdfHtml('Informe <1>', '<p>x</p>'), /^<head><meta charset="utf-8"><title>Informe &lt;1&gt;<\/title><style>[\s\S]*<\/style><\/head><body><h1>Informe &lt;1&gt;<\/h1><p>x<\/p><\/body>$/);
});

test('por qué no se analizó: escondido y fuera del envío salvo con NO ANALIZADA, con el motivo guardado elegido y escapado', () => {
  assert.match(motivosHtml(MOTIVOS, null), /^<fieldset class="rv-unanalyzed" data-unanalyzed hidden disabled><legend>¿Por qué no se analizó\?<\/legend><label><input type="radio" name="unanalyzed" value="sin-logs" \/><span>Al ir a analizar ya no había logs<\/span><\/label><label><input type="radio" name="unanalyzed" value="sin-trazas" \/><span>No hay trazas &lt;y&gt; no se reproduce<\/span><\/label><\/fieldset>$/);
  assert.match(motivosHtml(MOTIVOS, { category: 'NO ANALIZADA', unanalyzed: 'sin-trazas' }), /^<fieldset class="rv-unanalyzed" data-unanalyzed><legend>[\s\S]*value="sin-logs" \/>[\s\S]*value="sin-trazas" checked \/>/);
  assert.match(motivosHtml(MOTIVOS, { category: 'BBDD', unanalyzed: 'sin-logs' }), /data-unanalyzed hidden disabled>/);
});

test('la categorización de producto que trae de Remedy, escapada y con una raya donde no hay nada', () => {
  assert.equal(productoHtml(PRODUCTO), '<div class="rv-gen-row"><span>Categorización de producto</span><dl class="rv-product" data-product><dt>Almacén</dt><dd>AYS ES13 &lt;Illescas&gt;</dd><dt>SGA físico</dt><dd>ECOM ZARA ES13</dd><dt>Sistema</dt><dd>—</dd><dt>Producto</dt><dd>QA9-GESTIÓN</dd></dl></div>');
  assert.equal([...productoHtml(undefined).matchAll(/<dd>—<\/dd>/g)].length, 4);
  assert.match(panelDeGenerar(CIERRE, null), /data-cats>[\s\S]*data-unanalyzed hidden disabled>[\s\S]*data-product>[\s\S]*rv-gen-files/);
});

test('si la categoría guardada es la que propuso SIA, vuelve con la etiqueta «Recomendada» en su opción y en el aviso, con su porqué; si la cambió, sin etiqueta ni rastro de la sugerida', () => {
  const sigue = selectorDeCategoria(CATEGORIAS, { category: 'bug', suggested: 'bug', why: 'Cae <x>' });
  assert.match(sigue, /name="suggested" value="bug" \/>\s*<input type="hidden" name="why" value="Cae &lt;x&gt;" \/>/);
  assert.match(sigue, /<small class="rv-cat-suggestion" data-cat-suggestion aria-live="polite" data-state="suggested"><em class="rv-cat-badge" data-marca="recomendada">Recomendada<\/em>Cae &lt;x&gt;<\/small>/);
  assert.match(sigue, /data-pick-opt="bug" aria-selected="true">[^<]+<em class="rv-cat-badge" data-marca="recomendada">Recomendada<\/em><\/li>/);
  assert.equal([...sigue.matchAll(/data-marca="recomendada"/g)].length, 2);
  const cambiada = selectorDeCategoria(CATEGORIAS, { category: 'operativa', suggested: 'bug', why: 'x' });
  assert.match(cambiada, /name="suggested" value="" \/>\s*<input type="hidden" name="why" value="" \/>/);
  assert.match(cambiada, /data-cat-suggestion aria-live="polite" hidden><\/small>/);
  assert.doesNotMatch(cambiada, /recomendada/);
});
