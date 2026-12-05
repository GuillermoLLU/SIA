import { AVISO } from './constantes.js';
import { borrarEnElBridge } from './ayudantes-bridge.js';
import { ponerLaCapa } from './ayudantes-capa.js';

export const borrar = async (dependencias) => {
  const capa = ponerLaCapa(dependencias);
  try {
    await borrarEnElBridge(dependencias.api);
    dependencias.alBorrar();
    dependencias.avisar(AVISO);
  } catch (error) {
    dependencias.avisar(error.message);
  } finally {
    capa.quitar();
  }
};
