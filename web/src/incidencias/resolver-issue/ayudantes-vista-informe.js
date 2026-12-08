import { esc } from '../../ui/html.js';
import { loaderHtml } from '../../ui/loader.js';
import { respuestaDe } from './ayudantes-cierre.js';
import { fasesPara, pesoDe, resumenDe } from './ayudantes-reglas.js';
import { DESHACER, FICHERO, IMAGEN, PDF, ZIP } from './constantes-iconos.js';
import { ESTILO_DEL_PDF, FASES_DE_CIERRE, IDIOMAS, TEXTOS_DEL_INFORME } from './constantes.js';

const idiomasHtml = (guardado) => `<fieldset class="iss-lang"><legend>Idioma del mensaje</legend>${IDIOMAS.map((idioma) => `<label><input type="radio" name="lang" value="${idioma.key}"${(guardado?.lang ?? 'es') === idioma.key ? ' checked' : ''} /><span>${idioma.label}</span></label>`).join('')}</fieldset>`;

export const panelDeGenerar = (guardado) => `<div class="rv-gen" data-gen>
            <section class="rv-gen-sum"><h4>Lo que has escrito</h4><ol data-summary></ol></section>
            <section class="rv-gen-opts">
              <h4 class="rv-gen-title">Preparar el informe</h4>
              <div class="rv-gen-row"><span>Idioma del mensaje al centro</span>${idiomasHtml(guardado)}</div>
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

// El mensaje de resolución al centro, en forma de carta, con lo escrito en cada pregunta (sin las fichas de imagen, que
// van en el adjunto). Es lo que, al resolver, queda como nota pública para el centro (retocado, si se retoca)
const parrafoHtml = (texto) => esc(respuestaDe(texto)).replaceAll(/\n+/g, '<br>');

const correoHtml = (valores, imagenes, { idioma, id }) => {
  const textos = TEXTOS_DEL_INFORME[idioma];
  return `<section class="rv-rep rv-rep-mail">
        <div class="rv-rep-edit" contenteditable="plaintext-only" role="textbox" aria-multiline="true" aria-label="Mensaje al centro" data-rep-text>
        <p>${textos.hola}</p>
        <h5>${textos.what}</h5><p>${parrafoHtml(valores.what)}</p>
        <h5>${textos.how}</h5><p>${parrafoHtml(valores.how)}</p>
        <h5>${textos.prevent}</h5><p>${parrafoHtml(valores.prevent)}</p>
        <p>${textos.gracias}</p>
        <p>${textos.firma}</p>
        </div>
        ${imagenes.length ? adjuntoHtml(textos, imagenes, id) : ''}
      </section>`;
};

export const informeHtml = (valores, imagenes, opciones) => `<div class="rv-rtools"><small data-rep-hint>Puedes retocar el texto antes de resolver</small><button type="button" class="rv-link" data-rep-restore hidden>${DESHACER}Volver al texto de la IA</button><button type="button" class="lab-btn rv-pdf" data-pdf>${PDF}Descargar PDF</button></div>
        <div class="rv-rpanel" data-rpanel="mail">${correoHtml(valores, imagenes, opciones)}</div>`;

export const extrasHtml = (extras) => extras.map((extra, i) => `<li><span>${esc(extra.name)}</span><small>${(extra.size / 1024).toFixed(0)} KB</small><button type="button" class="rv-img-x" data-extra-drop="${i}" aria-label="Quitar ${esc(extra.name)}">×</button></li>`).join('');

export const pdfHtml = (titulo, cuerpo) => `<head><meta charset="utf-8"><title>${esc(titulo)}</title><style>
      ${ESTILO_DEL_PDF}
    </style></head><body><h1>${esc(titulo)}</h1>${cuerpo}</body>`;
