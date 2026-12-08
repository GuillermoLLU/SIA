import { catalogoPara, maxDelTitulo, partirElResumen } from '../compartido/ayudantes-categorizacion.js';

// La pestaña Categorización: el título y la base del resumen, cuánto cabe de título, el tipo de ticket, si se puede
// editar y los catálogos para los desplegables, el operacional solo con las categorías de su tipo
export const categorizacionDe = (issue, catalogo, editable) => {
  const { base, title } = partirElResumen(issue.summary);
  return { title, base, titleMax: maxDelTitulo(base), serviceType: issue.serviceType ?? '', editable, catalog: catalogoPara(catalogo, issue.serviceType) };
};
