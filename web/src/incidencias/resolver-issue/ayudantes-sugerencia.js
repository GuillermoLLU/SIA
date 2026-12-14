import { programarGuardado } from './ayudantes-borrador.js';
import { pedirSugerencia } from './ayudantes-bridge.js';
import { etiquetaDeCategoria } from './ayudantes-reglas.js';
import { PROPONIENDO, PROPUESTA_FALLIDA, SIN_PROPUESTA, SUGERIDA } from './constantes.js';

const avisoDe = (f) => f.querySelector('[data-cat-suggestion]');

const contar = (f, estado, texto) => {
  const aviso = avisoDe(f);
  Object.assign(aviso, { hidden: false, textContent: texto });
  aviso.dataset.state = estado;
};

const ponerLaSugerida = (r, f, { category, reason }) => {
  f.elements.category.value = category;
  f.querySelector('[data-cat-search]').value = etiquetaDeCategoria(r.categorias, category);
  contar(f, 'suggested', reason ? `${SUGERIDA} · ${reason}` : SUGERIDA);
  programarGuardado(r, f);
};

export const callarLaSugerencia = (f) => {
  avisoDe(f).hidden = true;
};

export const sugerirCategoria = async (r, f, id) => {
  if (f.elements.category.value) return;
  contar(f, 'loading', PROPONIENDO);
  const sugerencia = await pedirSugerencia(r.api, id).catch(() => PROPUESTA_FALLIDA);
  if (r.abierta !== id || !f.isConnected || f.elements.category.value) return callarLaSugerencia(f);
  return sugerencia.category ? ponerLaSugerida(r, f, sugerencia) : contar(f, 'none', `${SIN_PROPUESTA}: ${sugerencia.reason}`);
};
