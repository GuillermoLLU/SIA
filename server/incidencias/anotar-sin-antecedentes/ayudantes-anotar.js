import { nombresDeCentros, periodoDe } from '../compartido/ayudantes-relaciones.js';
import { ANTECEDENTES } from '../compartido/constantes-relaciones.js';
import { dejarNotaDeSia } from '../compartido/nota-de-sia.js';
import { exigirLaRecurrencia, issueMiaConNotas } from '../compartido/relaciones.js';
import { notaSinAntecedentes } from './ayudantes.js';

// «Sin antecedentes» en el periodo buscado (days), después de la recurrencia: la nota [ANTECEDENTES] que lo dice
export const anotarSinAntecedentes = async (piezas, quien, id, { days }) => {
  const issue = await issueMiaConNotas(piezas, quien, id, 'anotar los antecedentes de');
  exigirLaRecurrencia(issue);
  return dejarNotaDeSia(piezas, quien.accessToken, id, ANTECEDENTES, notaSinAntecedentes(issue, periodoDe(days), nombresDeCentros(piezas.foto.leer().issues)));
};
