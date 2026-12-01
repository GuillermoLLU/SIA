import { esc, TRASH_ICON } from '../../ui/html.js';
import { ICONOS_ROL, REGLA_BASICA, SIN_VISTAS, VISTAS } from './constantes.js';

export const textoDeVistas = (vistas) => {
  const nombres = VISTAS.filter((vista) => vistas.includes(vista.id)).map((vista) => vista.label);
  if (!nombres.length) return SIN_VISTAS;
  return nombres.length === 1 ? nombres[0] : `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}`;
};

export const reglaDe = (reglas, { rule_id: id }) => reglas.find((regla) => regla.id === id) || reglas.find((regla) => regla.builtin);

export const alternada = (lista, id) => (lista.includes(id) ? lista.filter((otro) => otro !== id) : [...lista, id]);

export const cajasDeVistas = (vistas) => VISTAS.map((vista) => {
  const encendida = vistas.includes(vista.id);
  return `<button type="button" class="pp-box ${encendida ? 'on' : 'off'}" data-v="${vista.id}" aria-pressed="${encendida}"><span class="b-ico">${vista.icon}</span><span class="b-name">${vista.label}</span></button>`;
}).join('');

export const opcionesDeRegla = (reglas) => [{ options: reglas.map((regla) => ({ value: regla.id, label: regla.label })) }];

const personas = (n) => `${n} ${n === 1 ? 'persona' : 'personas'}`;

const preguntaDeBorrado = (n) => {
  if (!n) return 'Nadie lo tiene.';
  return `${n === 1 ? 'La persona que lo tiene se queda' : `Las ${n} personas que lo tienen se quedan`} con sus vistas y su regla, como personalizadas.`;
};

const accionesDeFila = (rol, confirmar) => {
  if (rol.builtin === 'admin') return '<span class="pp-rl-fixed">Todas las vistas, fijo</span>';
  if (confirmar === rol.id) return `<span class="pp-rl-ask">${preguntaDeBorrado(Number(rol.people))}</span><button class="lab-btn" data-del-no>Cancelar</button><button class="lab-btn pp-danger-solid" data-del-yes="${esc(rol.id)}">Borrar rol</button>`;
  return `<button class="lab-btn" data-edit="${esc(rol.id)}">Editar</button>${rol.builtin ? '<span class="pp-rl-gap"></span>' : `<button class="icon-btn danger" data-del="${esc(rol.id)}" title="Borrar rol" aria-label="Borrar rol">${TRASH_ICON}</button>`}`;
};

const filaDeRol = (rol, reglas, confirmar) => `<div class="pp-rl">
        <span class="r-ico">${ICONOS_ROL[rol.builtin] || ICONOS_ROL.role}</span>
        <span class="pp-rl-main"><b>${esc(rol.name)}</b><span>${textoDeVistas(rol.views)}</span></span>
        <span class="pp-rl-rule">${esc(reglaDe(reglas, rol)?.label || REGLA_BASICA)}</span>
        <span class="pp-rl-n">${personas(Number(rol.people))}</span>
        ${accionesDeFila(rol, confirmar)}
      </div>`;

export const marcadoLista = ({ roles, rules }, confirmar) => `<div class="pp-rs-main"><div class="pp-rs-head"><div><h3>Roles</h3><p>Un rol es un conjunto de vistas y una regla de priorización. Cambiarlo cambia a todas las personas que lo tienen.</p></div>
        <button class="lab-btn primary" data-new-role>+ Nuevo rol</button></div>
      <div class="pp-rolelist">${roles.map((rol) => filaDeRol(rol, rules, confirmar)).join('')}</div></div>`;
