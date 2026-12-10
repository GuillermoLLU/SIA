import { MODELO } from './constantes.js';

export const cargarModelo = async (carpeta) => {
  const { pipeline, env } = await import('@xenova/transformers');
  env.cacheDir = carpeta;
  return pipeline('feature-extraction', MODELO);
};
