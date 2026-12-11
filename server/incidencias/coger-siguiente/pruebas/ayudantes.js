import { enRemedyFalso } from '../../compartido/pruebas/ayudantes.js';

export const aLaBase = (respuestas = {}) => ({ platform_issue_claims: [], platform_list_rules: [], platform_claim_next_issue: ({ p_candidates }) => p_candidates[0], ...respuestas });

// la foto y la base, con el Remedy falso: sin conexión, salvo que se le dé una
export const piezasCon = (foto, platform, clave = null, fallos = {}) => {
  const { remedy, enRemedy } = enRemedyFalso(foto, clave, fallos);
  return { remedy, piezas: { foto, platform, enRemedy } };
};
