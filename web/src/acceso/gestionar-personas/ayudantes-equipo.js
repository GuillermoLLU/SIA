import { FILTROS_FIJOS } from './constantes.js';

export const proyectosDe = (persona) => persona.knowledge.flatMap((base) => base.groups.map((grupo) => grupo.id));

export const chipsDeFiltro = (roles) => [['all', 'Todas'], ...roles.map((rol) => [rol.id, rol.name]), ['custom', 'Personalizado'], ['none', 'Sin conocimiento'], ['off', 'Desactivadas']];

const encajaFiltro = (persona, filtro) => filtro === 'all'
  || (filtro === 'off' ? !persona.active : filtro === 'none' ? !proyectosDe(persona).length : filtro === 'custom' ? !persona.role_id : persona.role_id === filtro);

export const filtroValido = (filtro, roles) => (FILTROS_FIJOS.includes(filtro) || roles.some((rol) => rol.id === filtro) ? filtro : 'all');

const encajaConsulta = (persona, consulta) => `${persona.name} ${persona.email}`.toLowerCase().includes(consulta);

export const filasDeLista = (personas, filtro, consulta) => personas.filter((persona) => encajaFiltro(persona, filtro) && encajaConsulta(persona, consulta));

export const nombreDeRol = (roles, persona) => roles.find((rol) => rol.id === persona.role_id)?.name || 'Personalizado';

export const reglaDe = (reglas, { rule_id: id }) => reglas.find((regla) => regla.id === id) || reglas.find((regla) => regla.builtin);

export const alternada = (lista, id) => (lista.includes(id) ? lista.filter((otro) => otro !== id) : [...lista, id]);

export const borradorDe = (persona) => ({ role_id: persona.role_id, views: [...persona.views], rule_id: persona.rule_id, active: persona.active, kn: proyectosDe(persona) });

export const conRol = (borrador, rol) => ({ ...borrador, role_id: rol.id, views: [...rol.views], rule_id: rol.rule_id });

export const conVista = (borrador, vista) => ({ ...borrador, role_id: null, views: alternada(borrador.views, vista) });

export const conRegla = (borrador, regla) => ({ ...borrador, role_id: null, rule_id: regla });

const mismoConjunto = (una, otra) => una.length === otra.length && una.every((id) => otra.includes(id));

const cambiosDeLaCuenta = (antes, borrador, reglas) => {
  const cuenta = {};
  if (borrador.role_id && borrador.role_id !== antes.role_id) cuenta.role = borrador.role_id;
  if (!borrador.role_id && (antes.role_id || !mismoConjunto(borrador.views, antes.views))) cuenta.views = borrador.views;
  const regla = reglaDe(reglas, borrador)?.id;
  if (!borrador.role_id && regla && (antes.role_id || regla !== reglaDe(reglas, antes).id)) cuenta.rule = regla;
  if (borrador.active !== antes.active) cuenta.active = borrador.active;
  return cuenta;
};

export const cambiosDe = (persona, borrador, reglas) => {
  const antes = borradorDe(persona);
  const cuenta = cambiosDeLaCuenta(antes, borrador, reglas);
  return { user: Object.keys(cuenta).length ? cuenta : null, projects: mismoConjunto(borrador.kn, antes.kn) ? null : borrador.kn };
};

export const hayCambios = (cambios) => Boolean(cambios.user || cambios.projects);

export const pideClaveNueva = (borrador) => typeof borrador.pw === 'string';
