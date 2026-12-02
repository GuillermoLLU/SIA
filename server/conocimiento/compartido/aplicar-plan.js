import { basesDeseadas, cambiarSuClave, crearSuClave, quitarSuClave } from './ayudantes-plan.js';
import { problemasDe } from './problemas.js';

export const aplicarPlan = (platform, jwt, persona, conexiones, actuales) => {
  const deseadas = basesDeseadas(persona, conexiones);
  return problemasDe([
    ...deseadas.filter((baseId) => actuales.has(baseId)).map((baseId) => () => cambiarSuClave(platform, jwt, persona, baseId, conexiones.get(baseId), actuales.get(baseId))),
    ...deseadas.filter((baseId) => !actuales.has(baseId)).map((baseId) => () => crearSuClave(platform, jwt, persona, baseId, conexiones.get(baseId))),
    ...[...actuales].filter(([baseId]) => !deseadas.includes(baseId)).map(([baseId, clave]) => () => quitarSuClave(platform, jwt, persona, baseId, conexiones.get(baseId), clave)),
  ]);
};
