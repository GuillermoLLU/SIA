import { grupoDe, nombresDeCentros, pasosDe, recurrenciaDe, tarjetaDe } from '../compartido/ayudantes-relaciones.js';
import { HECHAS } from '../compartido/constantes.js';
import { PERIODOS } from '../compartido/constantes-relaciones.js';

// Los antecedentes que ya tiene su grupo: las de su grupo resueltas o cerradas, sin ella ni las que no se saben
export const antecedentesDelGrupo = (grupo, id) => (grupo ? [grupo.parent, ...grupo.children] : []).filter((n) => n.id !== id && HECHAS.has(n.status));

// Su grupo, con las que la foto no tiene leídas de Remedy (así se sabe cuáles están resueltas); si Remedy no responde,
// esas van solo con su número
export const grupoCompleto = async (lectura, issue, issues) => {
  const grupo = grupoDe(issue, issues, nombresDeCentros(issues));
  const faltan = grupo ? [grupo.parent, ...grupo.children].filter((n) => n.missing).map((n) => n.id) : [];
  if (!faltan.length) return grupo;
  const halladas = await lectura.incidencias(faltan).catch(() => new Map());
  const llenar = (n) => (halladas.has(n.id) ? tarjetaDe(issue, nombresDeCentros([...issues, ...halladas.values()]))(halladas.get(n.id)) : n);
  return { parent: llenar(grupo.parent), children: grupo.children.map(llenar) };
};

// La pestaña Relaciones: la recurrencia por los filtros del método con su grupo completo, si se relaciona desde aquí
// (editable: de mi mesa), los pasos del método hechos (issue: con las notas de SIA) y los antecedentes de su grupo
export const relacionesDe = async (lectura, issue, issues, editable) => {
  const group = await grupoCompleto(lectura, issue, issues);
  const pasos = pasosDe(issue);
  return {
    ...recurrenciaDe(issue, issues), group, editable,
    steps: { recurrence: pasos.recurrence, background: pasos.background },
    background: { found: antecedentesDelGrupo(group, issue.id), note: pasos.backgroundNote, periods: PERIODOS },
  };
};
