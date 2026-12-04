import { HISTORICO } from './constantes.js';

export const historico = (cambios) => ({ ...HISTORICO, ...cambios });

export const cifrasDe = (html) => [...html.matchAll(/<div class="iss-kpi" data-marca="([a-z-]+)" title="([^"]*)"><span>([^<]*)<\/span><b>([^<]*)<\/b><small>([^<]*)<\/small><\/div>/g)].map((m) => m.slice(1));
