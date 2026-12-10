import { cabecera } from './ayudantes-ficha-de-skill.js';
import { VERSION_INICIAL } from './constantes-ficha-de-skill.js';

export const fichaDe = (id, texto) => {
  const datos = cabecera(texto);
  return {
    id,
    label: datos.commandLabel || datos.name || id,
    description: datos.commandDescription || datos.description || '',
    category: datos.category || '',
    version: datos.version || VERSION_INICIAL,
    enabled: datos.enabled !== 'false',
  };
};
