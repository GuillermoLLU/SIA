import { cleanPerms } from '../../shared/perms.js';
import { cambiarClave, crearClave, quitarClave } from './claves-de-la-base.js';
import { PREFIJO_DE_CLAVE, VISTAS_DE_CLAVE } from './constantes.js';

const permisosDeClave = (persona) => (persona.active && !persona.views.includes('admin') ? VISTAS_DE_CLAVE.filter((vista) => persona.views.includes(vista)) : []);

export const basesDeseadas = (persona, conexiones) => (permisosDeClave(persona).length ? [...conexiones.keys()] : []);

const camposDeClave = (persona) => ({ name: `${PREFIJO_DE_CLAVE}${persona.email}`, perms: cleanPerms(Object.fromEntries(permisosDeClave(persona).map((permiso) => [permiso, true]))) });

const guardarEnLaInstancia = (platform, jwt, idPersona, baseId, clave) => platform.rpc(jwt, 'platform_set_person_key', { p_user: idPersona, p_base: baseId, p_power_key: clave });

export const crearSuClave = async (platform, jwt, persona, baseId, conexion) => guardarEnLaInstancia(platform, jwt, persona.id, baseId, await crearClave(conexion, camposDeClave(persona)));

export const cambiarSuClave = async (platform, jwt, persona, baseId, conexion, clave) => {
  if (!(await cambiarClave(conexion, clave, camposDeClave(persona)))) await crearSuClave(platform, jwt, persona, baseId, conexion);
};

export const quitarSuClave = async (platform, jwt, persona, baseId, conexion, clave) => {
  if (conexion) await quitarClave(conexion, clave);
  await guardarEnLaInstancia(platform, jwt, persona.id, baseId, null);
};
