import { bugBloqueado, catalogoDeLaIssue, maxDelTitulo, partirElResumen } from '../compartido/ayudantes-categorizacion.js';

// La pestaña Categorización: el título y la base del resumen, cuánto cabe de título, el tipo de ticket, si se puede
// editar, si es un bug escalado (bug: su categoría operacional no se cambia) y los catálogos para los desplegables, el
// operacional solo con las categorías de su tipo (y BUG DEL SISTEMA solo si es un bug escalado)
export const categorizacionDe = (issue, catalogo, editable) => {
  const { base, title } = partirElResumen(issue.summary);
  return { title, base, titleMax: maxDelTitulo(base), serviceType: issue.serviceType ?? '', editable, bug: bugBloqueado(issue), catalog: catalogoDeLaIssue(catalogo, issue) };
};
