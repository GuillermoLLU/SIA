import { esc } from '../../ui/html.js';
import { loaderHtml } from '../../ui/loader.js';
import { etiquetaDeCategoria, fasesPara, pesoDe, resumenDe, saludo, sigueSugerida } from './ayudantes-reglas.js';
import { DESHACER, FICHERO, IMAGEN, PDF, ZIP } from './constantes-iconos.js';
import { ESTILO_DEL_PDF, FASES_DE_CIERRE, IDIOMAS, PRODUCTO, RECOMENDADA, RELLENO, SIN_ANALIZAR, TEXTOS_DEL_INFORME } from './constantes.js';

const idiomasHtml = (guardado) => `<fieldset class="iss-lang"><legend>Idioma del mensaje</legend>${IDIOMAS.map((idioma) => `<label><input type="radio" name="lang" value="${idioma.key}"${(guardado?.lang ?? 'es') === idioma.key ? ' checked' : ''} /><span>${idioma.label}</span></label>`).join('')}</fieldset>`;

export const insigniaHtml = () => `<em class="rv-cat-badge" data-marca="recomendada">${RECOMENDADA}</em>`;

const opcionHtml = (categoria, elegida, sugerida) => `<li role="option" data-pick-opt="${esc(categoria.id)}" aria-selected="${categoria.id === elegida}">${esc(categoria.label)}${categoria.id === sugerida ? insigniaHtml() : ''}</li>`;

const avisoDeLaSugeridaHtml = (guardado, sugerida) => `<small class="rv-cat-suggestion" data-cat-suggestion aria-live="polite"${sugerida ? ` data-state="suggested">${insigniaHtml()}${esc(guardado.why)}` : ' hidden>'}</small>`;

export const selectorDeCategoria = (categorias, guardado) => {
  const elegida = guardado?.category ?? '';
  const sugerida = sigueSugerida(guardado);
  return `<div class="rv-gen-row"><span>Categoría de cierre</span>
                <div class="pick rv-catbox" data-pick data-cats>
                  <input type="hidden" name="category" value="${esc(elegida)}" />
                  <input type="hidden" name="suggested" value="${esc(sugerida ? guardado.suggested : '')}" />
                  <input type="hidden" name="why" value="${esc(sugerida ? guardado.why : '')}" />
                  <input type="text" class="pick-btn" id="iss-f-category" data-cat-search data-pick-btn data-pick-label role="combobox" aria-expanded="false" aria-controls="rv-cat-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" placeholder="Busca o elige la categoría" value="${esc(etiquetaDeCategoria(categorias, elegida))}" />
                  <ul class="pick-list" id="rv-cat-list" role="listbox" hidden>${categorias.map((categoria) => opcionHtml(categoria, elegida, sugerida && guardado.suggested)).join('')}<li class="rv-catbox-none" role="presentation" hidden>Ninguna categoría coincide</li></ul>
                </div>${avisoDeLaSugeridaHtml(guardado, sugerida)}</div>`;
};

const motivoHtml = (motivo, elegido) => `<label><input type="radio" name="unanalyzed" value="${esc(motivo.id)}"${motivo.id === elegido ? ' checked' : ''} /><span>${esc(motivo.label)}</span></label>`;

export const motivosHtml = (motivos, guardado) => {
  const abierto = guardado?.category === SIN_ANALIZAR;
  return `<fieldset class="rv-unanalyzed" data-unanalyzed${abierto ? '' : ' hidden disabled'}><legend>¿Por qué no se analizó?</legend>${motivos.map((motivo) => motivoHtml(motivo, guardado?.unanalyzed)).join('')}</fieldset>`;
};

export const productoHtml = (producto) => `<div class="rv-gen-row"><span>Categorización de producto</span><dl class="rv-product" data-product>${PRODUCTO.map(([clave, nombre]) => `<dt>${nombre}</dt><dd>${esc(producto?.[clave] || '—')}</dd>`).join('')}</dl></div>`;

export const panelDeGenerar = ({ categorias, motivos, producto }, guardado) => `<div class="rv-gen" data-gen>
            <section class="rv-gen-sum"><h4>Lo que has escrito</h4><ol data-summary></ol></section>
            <section class="rv-gen-opts">
              <h4 class="rv-gen-title">Preparar el informe</h4>
              <div class="rv-gen-row"><span>Idioma del mensaje al centro</span>${idiomasHtml(guardado)}</div>
              ${selectorDeCategoria(categorias, guardado)}
              ${motivosHtml(motivos, guardado)}
              ${productoHtml(producto)}
              <div class="rv-gen-row rv-gen-grow"><span>Otros archivos</span>
                <label class="rv-gen-files"><input type="file" multiple data-extra />${FICHERO}<b>Añadir archivos</b><small>Opcional · informes, zips…</small></label>
                <ul class="rv-extras" data-extra-list></ul></div>
            </section>
          </div>`;

export const cargandoHtml = () => loaderHtml({ title: 'Redactando el informe' }).replace('data-loader>', 'data-loader hidden>');

const imagenesHtml = (n) => (n ? `<small>${IMAGEN}${n} ${n === 1 ? 'imagen' : 'imágenes'}</small>` : '');

const lineaDelResumen = (linea) => `<li><button type="button" data-go="${linea.n}" title="Volver a ${linea.titulo}"><span class="rv-sum-h"><b>${linea.titulo}</b><em data-level="${linea.level}">${linea.label}</em>${imagenesHtml(linea.imagenes)}</span><span class="rv-sum-x">${esc(linea.extracto)}</span></button></li>`;

export const resumenHtml = (valores) => resumenDe(valores).map(lineaDelResumen).join('');

const faseHtml = (fase) => `<li data-phase="${fase.key}"><i></i>${fase.text}</li>`;

export const fasesHtml = (conFicheros) => fasesPara(conFicheros).map(faseHtml).join('');

export const fasesDeCierreHtml = () => FASES_DE_CIERRE.map(faseHtml).join('');

const adjuntoHtml = (textos, imagenes, id) => `<div class="rv-rep-att"><i>${ZIP}</i><div><b>${esc(`adjuntos_${id}.zip`)}</b><small>${textos.att} · ${imagenes.length} ${imagenes.length === 1 ? textos.imagen : textos.imagenes} · ${pesoDe(imagenes.reduce((suma, imagen) => suma + imagen.size, 0))}</small></div></div>`;

const correoHtml = (imagenes, { idioma, hora, id }) => {
  const textos = TEXTOS_DEL_INFORME[idioma];
  return `<section class="rv-rep rv-rep-mail">
        <div class="rv-rep-edit" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Mensaje al centro" data-rep-text>
        <p>${saludo(idioma, hora)}</p>
        <h5>${textos.what}</h5><p>${RELLENO[2]}</p>
        <h5>${textos.how}</h5><p>${RELLENO[3]}</p>
        <h5>${textos.prevent}</h5><p>${RELLENO[0]}</p>
        <p>${textos.bye}</p>
        </div>
        ${imagenes.length ? adjuntoHtml(textos, imagenes, id) : ''}
      </section>`;
};

export const informeHtml = (imagenes, opciones) => `<div class="rv-rtools"><small data-rep-hint>Puedes retocar el texto antes de resolver</small><button type="button" class="rv-link" data-rep-restore hidden>${DESHACER}Volver al texto de la IA</button><button type="button" class="lab-btn rv-pdf" data-pdf>${PDF}Descargar PDF</button></div>
        <div class="rv-rpanel" data-rpanel="mail">${correoHtml(imagenes, opciones)}</div>`;

export const extrasHtml = (extras) => extras.map((extra, i) => `<li><span>${esc(extra.name)}</span><small>${(extra.size / 1024).toFixed(0)} KB</small><button type="button" class="rv-img-x" data-extra-drop="${i}" aria-label="Quitar ${esc(extra.name)}">×</button></li>`).join('');

export const pdfHtml = (titulo, cuerpo) => `<head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
      ${ESTILO_DEL_PDF}
    </style></head><body><h1>${esc(titulo)}</h1>${cuerpo}</body>`;
