import { conRegla, conRol, reglaDe } from './ayudantes-equipo.js';
import { escribirAlta, pintarAlta } from './ayudantes-alta.js';
import { pintarFicha } from './ayudantes-ficha.js';
import { pintarLista } from './ayudantes-pantalla.js';

const escribirClave = (e, valor) => {
  e.borrador = { ...e.borrador, pw: valor };
  e.ficha.querySelector('[data-save]').disabled = false;
  e.ficha.querySelector('[data-discard]').disabled = false;
  e.ficha.querySelector('.pp-save').classList.add('dirty');
};

const rolDe = (e, id) => e.roles.find((rol) => rol.id === id);

const enLaFicha = (e, nombre, valor) => {
  if (nombre === 'role' && valor !== e.borrador.role_id && rolDe(e, valor)) return pintarFicha(Object.assign(e, { borrador: conRol(e.borrador, rolDe(e, valor)) }));
  return nombre === 'rule' && valor !== reglaDe(e.reglas, e.borrador).id ? pintarFicha(Object.assign(e, { borrador: conRegla(e.borrador, valor) })) : undefined;
};

export const alEscribir = (e, evento) => {
  const { name: nombre, value: valor, dataset: datos } = evento.target;
  if (nombre === 'filter') return pintarLista(Object.assign(e, { filtro: valor }));
  if ('editPw' in datos) return escribirClave(e, valor);
  if (datos.new) return escribirAlta(e, datos.new, valor);
  if (nombre === 'new-role' && rolDe(e, valor)) return pintarAlta(Object.assign(e, { alta: conRol(e.alta, rolDe(e, valor)) }));
  if (nombre === 'new-rule') return pintarAlta(Object.assign(e, { alta: conRegla(e.alta, valor) }));
  return enLaFicha(e, nombre, valor);
};

export const alBuscar = (e, evento) => pintarLista(Object.assign(e, { consulta: evento.target.value.trim().toLowerCase() }));
