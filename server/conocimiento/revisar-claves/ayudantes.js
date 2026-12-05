import { aplicarPlan } from '../compartido/aplicar-plan.js';
import { comprobarClaves, tablaDeClaves } from '../compartido/ayudantes-claves.js';
import { quitarClave } from '../compartido/claves-de-la-base.js';
import { PREFIJO_DE_CLAVE } from '../compartido/constantes.js';
import { clavesPorBase, leerConexiones } from '../compartido/lecturas.js';
import { problemasDe } from '../compartido/problemas.js';

const listarClaves = async (conexion) => {
  const { data, error } = await tablaDeClaves(conexion).select().eq('owner', false);
  comprobarClaves(error);
  return data;
};

const huerfanas = (enLaBase, conocidas) => enLaBase.filter((clave) => clave.name.startsWith(PREFIJO_DE_CLAVE) && !conocidas.has(clave.key)).map((clave) => clave.key);

const barrerEn = async (conexion, conocidas) => {
  for (const clave of huerfanas(await listarClaves(conexion), conocidas)) await quitarClave(conexion, clave);
};

const barrerHuerfanas = async (platform, jwt, conexiones) => {
  const conocidas = new Set((await platform.rpc(jwt, 'platform_person_keys', {})).map((fila) => fila.power_key));
  return problemasDe([...conexiones.values()].map((conexion) => () => barrerEn(conexion, conocidas)));
};

const clavesDe = (filas, id) => clavesPorBase(filas.filter((fila) => fila.user_id === id));

const ponerAlDiaTodas = async (platform, jwt, personas, conexiones, claves) => {
  const problemas = [];
  for (const persona of personas) problemas.push(...await aplicarPlan(platform, jwt, persona, conexiones, clavesDe(claves, persona.id)));
  return problemas;
};

export const revisar = async (platform, jwt) => {
  const [personas, conexiones, claves] = await Promise.all([platform.rpc(jwt, 'platform_list_users'), leerConexiones(platform, jwt), platform.rpc(jwt, 'platform_person_keys', {})]);
  return [...await ponerAlDiaTodas(platform, jwt, personas, conexiones, claves), ...await barrerHuerfanas(platform, jwt, conexiones)];
};
