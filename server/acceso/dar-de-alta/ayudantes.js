import { isUuid } from '../../shared/ids.js';
import { FALTA_CLAVE, FORMA_EMAIL, FORMA_PROYECTO, MAX_BYTES_CLAVE, MAX_EMAIL, MAX_NOMBRE, MAX_PROYECTOS, MIN_CLAVE, SIN_CLAVE, SIN_EMAIL, SIN_NOMBRE, SIN_PROYECTOS, SIN_ROL } from './constantes.js';

const largo = (texto) => [...texto].length;

const emailValido = (email) => typeof email === 'string' && email.trim().length <= MAX_EMAIL && FORMA_EMAIL.test(email.trim());

const nombreValido = (nombre) => typeof nombre === 'string' && largo(nombre.trim()) >= 1 && largo(nombre.trim()) <= MAX_NOMBRE;

const claveValida = (clave) => typeof clave === 'string' && largo(clave) >= MIN_CLAVE && Buffer.byteLength(clave) <= MAX_BYTES_CLAVE;

const sinClave = (clave) => clave === undefined || (typeof clave === 'string' && !clave.trim());

const rolValido = (rol) => rol === undefined || rol === null || isUuid(rol);

const proyectoValido = (id) => typeof id === 'string' && FORMA_PROYECTO.test(id);

const proyectosValidos = (proyectos) => proyectos === undefined || (Array.isArray(proyectos) && proyectos.length <= MAX_PROYECTOS && proyectos.every(proyectoValido));

export const problemaAlta = ({ email, name, password, role, projects }) => {
  if (!emailValido(email)) return SIN_EMAIL;
  if (!nombreValido(name)) return SIN_NOMBRE;
  if (sinClave(password)) return FALTA_CLAVE;
  if (!claveValida(password)) return SIN_CLAVE;
  if (!rolValido(role)) return SIN_ROL;
  return proyectosValidos(projects) ? null : SIN_PROYECTOS;
};

export const peticionDeAlta = ({ email, name, password, role }) => ({ action: 'create', email: email.trim().toLowerCase(), name: name.trim().toUpperCase(), password, role: role ?? null });

export const asignar = async (asignarProyectos, jwt, id, proyectos) => {
  if (!proyectos.length) return null;
  try {
    await asignarProyectos(jwt, id, proyectos);
    return null;
  } catch (error) {
    return error.message;
  }
};
