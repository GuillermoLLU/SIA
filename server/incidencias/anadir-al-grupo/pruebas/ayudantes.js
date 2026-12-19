import { plataformaFalsa } from '../../compartido/pruebas/ayudantes.js';
import { COGIDAS } from './constantes.js';

export const plataforma = (cambios = {}) => plataformaFalsa({ platform_issue_claims: COGIDAS, platform_issue_notes: [], ...cambios });
