import { OPCIONES } from './constantes.js';

export const crearVectorizar = (cargar) => {
  let modelo = null;
  return async (prefijo, texto) => {
    modelo ??= cargar();
    const extraer = await modelo.catch((error) => {
      modelo = null;
      throw error;
    });
    const { data } = await extraer(`${prefijo}: ${texto}`, OPCIONES);
    return JSON.stringify([...data]);
  };
};
