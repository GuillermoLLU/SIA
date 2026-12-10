import { esc } from '../../ui/html.js';
import { filasDeLista, filtroValido } from './ayudantes-equipo.js';
import { marcadoFiltro, marcadoLista } from './ayudantes-marcado-lista.js';
import { personaElegida, pintarFicha, salirDeFicha } from './ayudantes-ficha.js';
import { pintarAlta } from './ayudantes-alta.js';

export const mostrar = (e, pantalla, sub = null) => {
  e.pantalla = pantalla;
  e.raiz.classList.toggle('open', pantalla !== 'list');
  e.ficha.hidden = pantalla !== 'person' && pantalla !== 'new';
  e.hueco.hidden = pantalla !== 'roles';
  if (pantalla !== 'roles') e.vistaRoles.close();
  e.onScreen(sub);
};

export const pintarLista = (e) => {
  e.raiz.querySelector('[data-list]').innerHTML = marcadoLista(filasDeLista(e.personas, e.filtro, e.consulta), { yo: e.me.id, roles: e.roles, reglas: e.reglas, base: e.base });
};

const leer = async (api, ruta, campo) => (await api(ruta))[campo];

const repintar = (e) => {
  if (e.pantalla === 'person') return personaElegida(e) ? pintarFicha(e) : salirDeFicha(e);
  if (e.alta) return pintarAlta(e);
  return e.pantalla === 'roles' ? e.vistaRoles.paint() : undefined;
};

export const cargar = async (e) => {
  try {
    [e.personas, e.base, e.roles, e.reglas] = await Promise.all([leer(e.api, '/users', 'users'), leer(e.api, '/knowledge/base', 'base'), leer(e.api, '/users/roles', 'roles'), leer(e.api, '/users/rules', 'rules')]);
  } catch (error) {
    e.raiz.querySelector('[data-list]').innerHTML = `<div class="pp-empty">No se pudo cargar: ${esc(error.message)}</div>`;
    return;
  }
  e.filtro = filtroValido(e.filtro, e.roles);
  e.raiz.querySelector('[data-chips]').innerHTML = marcadoFiltro(e.filtro, e.roles);
  pintarLista(e);
  repintar(e);
};

export const volverALaLista = (e) => {
  if (e.pantalla === 'list') return;
  Object.assign(e, { alta: null, creada: null });
  mostrar(e, 'list');
};

export const abrirRoles = (e) => {
  mostrar(e, 'roles', { back: () => volverALaLista(e), parent: 'Equipo' });
  e.vistaRoles.open();
};
