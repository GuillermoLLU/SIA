import { isUuid } from '../../shared/ids.js';
import { CAMPOS_DE_LA_BASE, FALTA_CLAVE, MAX_BYTES_CLAVE, MAX_NOMBRE, MAX_VISTA, MAX_VISTAS, MIN_CLAVE, SIN_ACCESO, SIN_CLAVE, SIN_NOMBRE, SIN_REGLA, SIN_ROL, SIN_VISTAS } from './constantes.js';

const largo = (texto) => [...texto].length;

const nombreValido = (nombre) => typeof nombre === 'string' && largo(nombre.trim()) >= 1 && largo(nombre.trim()) <= MAX_NOMBRE;

const vistaValida = (vista) => typeof vista === 'string' && vista.length <= MAX_VISTA;

const vistasValidas = (vistas) => Array.isArray(vistas) && vistas.length <= MAX_VISTAS && vistas.every(vistaValida);

const claveValida = (clave) => typeof clave === 'string' && largo(clave) >= MIN_CLAVE && Buffer.byteLength(clave) <= MAX_BYTES_CLAVE;

export const problemaCambio = ({ name, role, views, rule, active, password }) => {
  if (name !== undefined && !nombreValido(name)) return SIN_NOMBRE;
  if (role !== undefined && !isUuid(role)) return SIN_ROL;
  if (views !== undefined && !vistasValidas(views)) return SIN_VISTAS;
  if (rule !== undefined && !isUuid(rule)) return SIN_REGLA;
  if (active !== undefined && typeof active !== 'boolean') return SIN_ACCESO;
  if (typeof password === 'string' && !password.trim()) return FALTA_CLAVE;
  return password === undefined || claveValida(password) ? null : SIN_CLAVE;
};

const enLaBase = (cambio) => CAMPOS_DE_LA_BASE.filter(([campo]) => cambio[campo] !== undefined);

export const cambiarDatos = async (platform, jwt, id, cambio) => {
  const campos = enLaBase(cambio);
  if (!campos.length) return;
  const argumentos = Object.fromEntries(campos.map(([campo, parametro]) => [parametro, campo === 'name' ? cambio.name.trim() : cambio[campo]]));
  await platform.rpc(jwt, 'platform_update_user', { p_user: id, ...argumentos });
};

export const cambiarClave = async (platform, jwt, id, clave) => {
  if (clave !== undefined) await platform.users(jwt, { action: 'set_password', id, password: clave });
};

export const tocaElAcceso = ({ role, views, active }) => role !== undefined || views !== undefined || active !== undefined;
