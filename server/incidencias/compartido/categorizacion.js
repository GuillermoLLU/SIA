import { catalogoPara, nivelesQueFaltan, partirElResumen } from './ayudantes-categorizacion.js';
import { ETIQUETAS_DE_PRODUCTO, ETIQUETAS_OPERACIONALES, SIN_CATEGORIZACION, TITULO } from './constantes-categorizacion.js';

// Lo que le falta a la categorización de una issue para resolverla → [etiqueta]: el título (lo que va tras « - » en el
// resumen) y, con el catálogo de Remedy (catalogos, de remedy.js: null sin Remedy; si no se puede leer ahora, tampoco),
// cada nivel de producto y el operacional, como al guardarla (con las operacionales de su tipo de ticket)
export const faltaParaResolver = async (catalogos, issue) => {
  const titulo = partirElResumen(issue.summary).title ? [] : [TITULO];
  const catalogo = await catalogos().catch(() => null);
  if (!catalogo) return titulo;
  const c = issue.categorization ?? SIN_CATEGORIZACION;
  const suyo = catalogoPara(catalogo, issue.serviceType);
  return [...titulo, ...nivelesQueFaltan(suyo.product, [...c.product, c.productName], ETIQUETAS_DE_PRODUCTO), ...nivelesQueFaltan(suyo.operational, [c.operational], ETIQUETAS_OPERACIONALES)];
};
