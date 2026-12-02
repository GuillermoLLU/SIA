import { VERSION_INICIAL } from './constantes.js';

const lineaDe = (linea) => {
  const [clave, ...valor] = linea.split(':');
  return valor.length ? [[clave.trim(), valor.join(':').trim().replace(/^(["'])((?:(?!\1).)*)\1$/, '$2')]] : [];
};

const cabecera = (texto) => {
  const encontrada = texto.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return encontrada ? Object.fromEntries(encontrada[1].split(/\r?\n/).flatMap(lineaDe)) : {};
};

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
