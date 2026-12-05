import { ponerLaCapa } from '../compartido/capa.js';
import { AVISO } from './constantes.js';
import { borrarEnElBridge } from './ayudantes-bridge.js';
import { crearLaTarjeta } from './ayudantes-tarjeta.js';

export const borrar = async (dependencias) => {
  const capa = ponerLaCapa(dependencias, crearLaTarjeta());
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
