import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { significadoDe } from '../compartido/ayudantes-categorizacion.js';
import { INFO } from '../compartido/constantes-iconos.js';
import { gruposOperacionales, lineasFijas, loQueFalta, nombreDelCampo, opcionesDelNivel, pistaDelBug, tipoDeTicket } from './ayudantes-reglas.js';
import { ELIGE, GRUPOS, NO_DISPONIBLE, PISTAS, SIN_OPCIONES } from './constantes.js';

// lo que es un nivel, al pasar el ratón por su icono
const pistaHtml = (texto) => `<span class="iss-cat-tip" tabindex="0" title="${esc(texto)}" aria-label="${esc(texto)}">${INFO}</span>`;

// Lo que ya tiene, mientras llega el catálogo de Remedy (o si no se puede leer)
export const fijaHtml = (issue) => `<div class="iss-cat-fija" data-marca="categorizacion-fija">${lineasFijas(issue).map(({ titulo, lineas }) => `<div><h4 class="iss-sub">${titulo}</h4>
            <dl>${lineas.map(([nivel, valor]) => `<dt>${nivel}</dt><dd>${esc(valor || '—')}</dd>`).join('')}</dl>
          </div>`).join('')}
        </div>`;

// El desplegable de un nivel: las operacionales por tipo y con lo que significa cada una; lo que tiene y no está entre
// las opciones (no está en el catálogo o no es de su tipo de ticket), aparte y marcado, para cambiarlo
const nivelHtml = (grupo, k, filas, elegido, apagado) => {
  const opciones = opcionesDelNivel(filas, elegido, k);
  const valor = elegido[k];
  const fuera = valor && !opciones.includes(valor) ? [{ label: NO_DISPONIBLE, options: [{ value: valor, label: valor }] }] : [];
  const grupos = [...fuera, ...(grupo === 'operational' ? gruposOperacionales(opciones) : [{ options: opciones.map((opcion) => ({ value: opcion, label: opcion })) }])];
  const ninguna = !opciones.length && !fuera.length;
  return pickerHtml({ id: `iss-cat-${grupo}-${k}`, name: nombreDelCampo(grupo, k), value: valor, groups: grupos, placeholder: ninguna ? SIN_OPCIONES : ELIGE, disabled: apagado || ninguna });
};

const pistaDebajo = (pista) => (pista ? `<small class="iss-cat-hint">${esc(pista)}</small>` : '');

// lo que significa la operacional elegida, debajo de su campo, y lo de BUG DEL SISTEMA (que solo pone SIA)
const significadoHtml = (grupo, valor, datos) => {
  if (grupo !== 'operational') return '';
  return `${pistaDebajo(significadoDe(valor)?.pista)}${pistaDebajo(pistaDelBug(datos, valor))}`;
};

const grupoHtml = (grupo, datos, valores, apagado) => `<fieldset class="iss-cat-group"><legend class="iss-sub">${grupo.titulo}</legend>
      ${grupo.niveles.map((nivel, k) => `<div class="iss-field"><span>${nivel} ${pistaHtml(PISTAS[grupo.clave][k])}</span>${nivelHtml(grupo.clave, k, datos.catalog[grupo.clave], valores[grupo.clave], apagado || (grupo.clave === 'operational' && Boolean(datos.bug)))}${significadoHtml(grupo.clave, valores[grupo.clave][k], datos)}</div>`).join('')}
    </fieldset>`;

const pieHtml = (editable, guardando, faltan) => (editable
  ? `<footer><button class="lab-btn primary" type="submit" data-marca="guardar-la-categorizacion"${guardando || faltan ? ' disabled' : ''}>${guardando ? 'Guardando…' : 'Guardar en Remedy'}</button></footer>`
  : '<p class="iss-low">Solo se edita en una incidencia de tu mesa.</p>');

// datos: lo del bridge ({ base, titleMax, serviceType, editable, bug, catalog }; bug: un bug escalado, con la operacional
// bloqueada); valores: lo elegido; error: el último rechazo
export const formularioHtml = ({ datos, valores, guardando = false, error = '' }) => {
  const apagado = !datos.editable || guardando;
  const faltan = loQueFalta(datos.catalog, valores);
  return `<form class="iss-cat" data-cat-form data-marca="formulario-de-categorizacion" novalidate>
    <p class="iss-cat-type"><span class="iss-low">Tipo de ticket</span> ${esc(tipoDeTicket(datos.serviceType))}</p>
    <label class="iss-field"><span>Título</span>
      <div class="iss-cat-title"><span>${esc(datos.base)} - </span><input name="title" type="text" maxlength="${datos.titleMax}" value="${esc(valores.title)}" placeholder="Lo que pasa, en pocas palabras" autocomplete="off"${apagado ? ' disabled' : ''} /></div>
      <small>Se añade al resumen de Remedy. Como mucho ${datos.titleMax} caracteres.</small>
    </label>
    ${GRUPOS.map((grupo) => grupoHtml(grupo, datos, valores, apagado)).join('')}
    ${faltan.length ? `<p class="iss-cat-missing" data-marca="falta-por-cubrir">Falta por cubrir: ${esc(faltan.join(', '))}.</p>` : ''}
    <p class="iss-act-err"${error ? '' : ' hidden'}>${esc(error)}</p>
    ${pieHtml(datos.editable, guardando, faltan.length)}
  </form>`;
};

export const falloHtml = (issue, mensaje) => `<p class="iss-act-err" data-marca="error-de-la-categorizacion">${esc(mensaje)}</p>${fijaHtml(issue)}`;
