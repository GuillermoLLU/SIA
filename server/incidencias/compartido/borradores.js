import { conEstado } from '../../shared/con-estado.js';
import { prepararBorradores } from './ayudantes-borradores.js';
import { NO_SE_GUARDA, SIN_BORRADORES } from './constantes.js';

export const abrirBorradores = (fichero) => {
  try {
    return prepararBorradores(fichero);
  } catch (error) {
    console.warn(`[sia] no se pudo abrir la BBDD de borradores de Resolver: ${error.message}`);
    return null;
  }
};

export const escribirEnBorradores = (db, escribir) => {
  if (!db) throw conEstado(503, SIN_BORRADORES);
  try {
    return escribir(db);
  } catch (error) {
    throw error.status ? error : conEstado(503, NO_SE_GUARDA);
  }
};

export const intentarEnBorradores = (db, hacer, siFalla) => {
  try {
    return hacer(db);
  } catch {
    return siFalla;
  }
};
