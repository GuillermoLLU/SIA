import { hechaTexto } from '../compartido/ayudantes-relaciones.js';

// La nota [ANTECEDENTES] de los que ya tiene su grupo
export const notaDeLosDelGrupo = (padre, halladas) => `Antecedentes del grupo de ${padre}: ${halladas.map(hechaTexto).join(', ')}.`;
