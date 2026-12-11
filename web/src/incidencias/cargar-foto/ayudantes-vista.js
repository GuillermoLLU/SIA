import { RECARGAR } from '../compartido/constantes-iconos.js';
import { AL_DIA, CARGANDO, CARGAR, DE_REMEDY, SIN_ACTUALIZAR } from './constantes.js';

const etiquetaHtml = ({ clase, texto, titulo, marca }, cargando) => `<label class="${clase} ${cargando ? 'iss-busy' : ''}" title="${titulo}" data-marca="${marca}">${cargando ? CARGANDO : texto}<input type="file" accept=".csv,text/csv" data-csv hidden ${cargando ? 'disabled' : ''}></label>`;

// con Remedy conectado, las issues salen de Remedy: no se ofrece cargar un CSV (el bridge lo rechazaría)
export const botonHtml = (cargando, remedy) => (remedy ? '' : etiquetaHtml({ clase: 'iss-load', texto: CARGAR, titulo: '', marca: 'cargar-csv' }, cargando));

export const fechaHtml = ({ date, stale }, cargando, remedy) => (remedy ? `<span class="iss-date iss-date-remedy" title="${DE_REMEDY}" data-marca="fecha-de-la-foto">${date}</span>` : etiquetaHtml({
  clase: `iss-date${stale ? ' stale' : ''}`,
  texto: `${date}${stale ? RECARGAR : ''}`,
  titulo: stale ? SIN_ACTUALIZAR : AL_DIA,
  marca: 'fecha-de-la-foto',
}, cargando));
