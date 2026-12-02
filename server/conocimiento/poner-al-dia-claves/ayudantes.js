import { aplicarPlan } from '../compartido/aplicar-plan.js';
import { clavesPorBase, leerConexiones } from '../compartido/lecturas.js';

export const ponerAlDia = async (platform, jwt, id) => {
  const [personas, conexiones, claves] = await Promise.all([platform.rpc(jwt, 'platform_list_users'), leerConexiones(platform, jwt), platform.rpc(jwt, 'platform_person_keys', { p_user: id })]);
  return aplicarPlan(platform, jwt, personas.find((persona) => persona.id === id) ?? { id }, conexiones, clavesPorBase(claves));
};
