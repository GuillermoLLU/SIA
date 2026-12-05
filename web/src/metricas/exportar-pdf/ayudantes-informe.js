import { esc } from '../../ui/html.js';
import { CSS_DE_IMPRESION } from './constantes.js';
import { cabeceraDelInforme, tituloDelInforme } from './ayudantes-cabecera.js';

const tituloDeLaPestana = (pestana, j, todas) => `<h2 class="mt-rep-tab${j ? ' mt-rep-break' : ''}">${todas.length > 1 ? `${j + 1}. ` : ''}${esc(pestana.nombre)}</h2>`;

export const partesDelInforme = (contenido, logo) => {
  const nombres = contenido.pestanas.map((pestana) => pestana.nombre);
  const titulo = tituloDelInforme({ pestanas: nombres, frente: contenido.frente, sujeto: contenido.sujeto });
  return {
    titulo,
    cabecera: cabeceraDelInforme(titulo, { ...contenido, pestanas: nombres }),
    cuerpo: contenido.arriba + contenido.pestanas.map((pestana, j, todas) => `${tituloDeLaPestana(pestana, j, todas)}${pestana.html}`).join(''),
    colores: contenido.colores,
    logo,
  };
};

export const informeHtml = ({ titulo, cabecera, cuerpo, colores, logo }, { estilos, vars, base }) => `<!doctype html><html lang="es" class="styled" data-mode="light" style="${esc(vars)}"><head><meta charset="utf-8">
    <base href="${esc(base)}"><title>${esc(titulo)}</title>${estilos}<style>${CSS_DE_IMPRESION}</style></head>
    <body><div class="mt-view mt-print" style="${esc(colores)}"><img class="mt-rep-logo" src="${esc(logo)}" alt="SIA">${cabecera}${cuerpo}</div></body></html>`;
