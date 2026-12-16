import { esc } from '../../ui/html.js';
import { ICONO_BASE, VISTAS } from './constantes.js';

export const cajasDeVistas = (vistas, atributo, apagado = false) => VISTAS.map((vista) => {
  const encendida = vistas.includes(vista.id);
  return `<button type="button" class="pp-box ${encendida ? 'on' : 'off'}" ${atributo}="${vista.id}" aria-pressed="${encendida}"${apagado ? ' disabled' : ''}><span class="b-ico">${vista.icon}</span><span class="b-name">${vista.label}</span></button>`;
}).join('');

export const opcionesDeRegla = (reglas) => [{ options: reglas.map((regla) => ({ value: regla.id, label: regla.label })) }];

export const opcionesDeRol = (roles) => [{ options: roles.map((rol) => ({ value: rol.id, label: rol.name })) }];

export const campoClave = (valor, atributo) => `<div class="pp-pw"><input class="settings-input" ${atributo} value="${esc(valor)}" aria-label="Contraseña" spellcheck="false" /><button type="button" class="lab-btn" data-pw-copy>Copiar</button><button type="button" class="lab-btn" data-pw-regen title="Generar otra" aria-label="Generar otra">↻</button></div>`;

const cajaDeProyecto = (grupo, elegidos, atributo, apagado) => {
  const encendido = elegidos.includes(grupo.id);
  return `<button type="button" class="pp-kb${encendido ? ' on' : ''}" ${atributo}="${esc(grupo.id)}" aria-pressed="${encendido}"${apagado ? ' disabled' : ''} title="${encendido ? 'Lo ve · quitar' : 'No lo ve · dar'}">${ICONO_BASE}<span>${esc(grupo.name)}</span></button>`;
};

export const marcadoProyectos = (base, elegidos, atributo, apagado = false) => {
  if (!base) return '<div class="pp-callout" data-marca="aviso-de-conocimiento">La instancia aún no tiene base de conocimiento.</div>';
  if (!base.groups) return `<div class="pp-callout" data-marca="aviso-de-conocimiento">${esc(base.groupsError || 'La base aún no tiene su clave de poder, así que SIA no puede leer sus proyectos.')}</div>`;
  if (!base.groups.length) return `<div class="pp-callout" data-marca="aviso-de-conocimiento">«${esc(base.name)}» aún no tiene proyectos: créalos en Administración.</div>`;
  return `<div class="pp-kbs" data-marca="proyectos">${base.groups.map((grupo) => cajaDeProyecto(grupo, elegidos, atributo, apagado)).join('')}</div>`;
};
