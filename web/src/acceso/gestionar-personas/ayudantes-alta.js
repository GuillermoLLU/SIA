import { initials } from '../../ui/initials.js';
import { claveFuerte } from './ayudantes-clave.js';
import { conRol, reglaDe } from './ayudantes-equipo.js';
import { abrirFicha } from './ayudantes-ficha.js';
import { marcadoAlta } from './ayudantes-marcado-alta.js';
import { cargar, mostrar } from './ayudantes-pantalla.js';
import { SIN_APELLIDO, VISTAS_DE_ALTA } from './constantes.js';

export const pintarAlta = (e) => {
  e.ficha.innerHTML = marcadoAlta({ alta: e.alta, roles: e.roles, reglas: e.reglas, base: e.base });
  if (!e.alta.name) e.ficha.querySelector('[data-new="name"]').focus();
};

export const cerrarAlta = (e) => {
  e.alta = null;
  mostrar(e, 'list');
};

export const abrirAlta = (e) => {
  const agente = e.roles.find((rol) => rol.builtin === 'agent');
  const vacia = { role_id: null, views: [...VISTAS_DE_ALTA], rule_id: null, kn: [] };
  e.alta = { ...(agente ? conRol(vacia, agente) : vacia), name: '', email: '', pw: claveFuerte(), vinculo: { tono: '', texto: SIN_APELLIDO } };
  mostrar(e, 'new', { back: () => cerrarAlta(e), parent: 'Equipo' });
  pintarAlta(e);
};

export const escribirAlta = (e, campo, valor) => {
  e.alta[campo] = valor;
  if (campo === 'name') e.ficha.querySelector('[data-new-av]').textContent = initials(valor);
};

const personalizar = async (e, alta, id, aviso) => {
  if (alta.role_id) return aviso;
  return (await e.api(`/users/${encodeURIComponent(id)}`, { method: 'PUT', body: { views: alta.views, rule: reglaDe(e.reglas, alta)?.id } })).warning || aviso;
};

const conLaNueva = (e, alta, nueva) => {
  if (e.personas.some((persona) => persona.id === nueva.id)) return;
  e.personas = [...e.personas, { id: nueva.id, email: nueva.email, name: nueva.name, role_id: alta.role_id, views: alta.views, rule_id: alta.rule_id, active: true, last_sign_in_at: null, knowledge: [] }];
};

export const darDeAlta = async (e, boton) => {
  const alta = e.alta;
  boton.disabled = true;
  try {
    const { user: nueva, warning } = await e.api('/users', { method: 'POST', body: { email: alta.email, name: alta.name.trim(), role: alta.role_id, password: alta.pw, projects: alta.kn } });
    e.creada = { id: nueva.id, email: nueva.email, pw: alta.pw, warning: await personalizar(e, alta, nueva.id, warning) };
    e.alta = null;
    await cargar(e);
    conLaNueva(e, alta, nueva);
    abrirFicha(e, nueva.id);
    e.toast(`${nueva.name} ya puede entrar`);
  } catch (error) {
    e.ficha.querySelector('[data-new-msg]').textContent = error.message;
    boton.disabled = false;
  }
};
