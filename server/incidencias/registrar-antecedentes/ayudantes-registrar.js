import { conEstado } from '../../shared/con-estado.js';
import { ANTECEDENTES } from '../compartido/constantes-relaciones.js';
import { dejarNotaDeSia } from '../compartido/nota-de-sia.js';
import { exigirLaRecurrencia, issueMiaConNotas, losDelGrupo } from '../compartido/relaciones.js';
import { notaDeLosDelGrupo } from './ayudantes.js';
import { SIN_LOS_DEL_GRUPO } from './constantes.js';

// Registrar los antecedentes que ya tiene su grupo en Remedy, después de la recurrencia: la nota [ANTECEDENTES] con ellos
export const registrarAntecedentes = async (piezas, quien, id) => {
  exigirLaRecurrencia(await issueMiaConNotas(piezas, quien, id, 'anotar los antecedentes de'));
  const { root, found } = await losDelGrupo(piezas.lectura, id);
  if (!found.length) throw conEstado(409, SIN_LOS_DEL_GRUPO);
  return dejarNotaDeSia(piezas, quien.accessToken, id, ANTECEDENTES, notaDeLosDelGrupo(root, found));
};
