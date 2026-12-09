import { dondeSeBusco } from '../compartido/ayudantes-relaciones.js';
import { EN_EL_PERIODO } from './constantes.js';

// La nota de sin antecedentes, por los filtros del método y con el periodo buscado
export const notaSinAntecedentes = (issue, dias, nombres) => `Sin antecedentes: no hay incidencias resueltas o cerradas del mismo problema ${dondeSeBusco(issue, nombres)} ${EN_EL_PERIODO[dias]}.`;
