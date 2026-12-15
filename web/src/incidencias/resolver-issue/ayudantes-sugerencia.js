import { programarGuardado } from './ayudantes-borrador.js';
import { pedirSugerencia } from './ayudantes-bridge.js';
import { etiquetaDeCategoria, textoDeSugerida } from './ayudantes-reglas.js';
import { PROPONIENDO, PROPUESTA_FALLIDA, SIN_PROPUESTA } from './constantes.js';

const avisoDe = (f) => f.querySelector('[data-cat-suggestion]');

const contar = (f, estado, texto) => {
  const aviso = avisoDe(f);
  Object.assign(aviso, { hidden: false, textContent: texto });
  aviso.dataset.state = estado;
};

const ponerLaSugerida = (r, f, { category, reason }) => {
  f.elements.category.value = category;
  f.elements.suggested.value = category;
  f.elements.why.value = reason;
  f.querySelector('[data-cat-search]').value = etiquetaDeCategoria(r.categorias, category);
  contar(f, 'suggested', textoDeSugerida(reason));
  programarGuardado(r, f);
};

export const callarLaSugerencia = (f) => {
  avisoDe(f).hidden = true;
  f.elements.suggested.value = '';
  f.elements.why.value = '';
};

export const sugerirCategoria = async (r, f, id) => {
  if (f.elements.category.value) return;
  contar(f, 'loading', PROPONIENDO);
  const sugerencia = await pedirSugerencia(r.api, id).catch(() => PROPUESTA_FALLIDA);
  if (r.abierta !== id || !f.isConnected || f.elements.category.value) return callarLaSugerencia(f);
  return sugerencia.category ? ponerLaSugerida(r, f, sugerencia) : contar(f, 'none', `${SIN_PROPUESTA}: ${sugerencia.reason}`);
};
