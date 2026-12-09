// las abiertas por los filtros del método que aún no son de su familia: el número de la pestaña
export const abiertasSinRelacionar = (r) => r.candidates.filter((c) => !c.inFamily).length;

// un centro por su nombre (si no lo tiene, su código)
const nombreDelCentro = (options, codigo) => options.center.find((c) => c.code === codigo)?.name || codigo;

// lo que dicen unos filtros: «del centro BR · módulo EPAC · «impresora»», «de todos los centros»
export const filtrosTexto = (f, options) => [f.center ? `del centro ${nombreDelCentro(options, f.center)}` : 'de todos los centros',
  ...(f.module ? [`módulo ${f.module}`] : []), ...(f.q ? [`«${f.q}»`] : [])].join(' · ');

// El paso con el que se abre «Buscar relaciones»: los antecedentes si la recurrencia está hecha y ellos no; si no, la
// recurrencia (también si están las dos, para volver a buscar)
export const pasoSiguiente = (steps) => (steps.recurrence && !steps.background ? 'background' : 'recurrence');

// lo que dice el pie de la pestaña según los pasos hechos
export const pieDeLosPasos = (steps) => {
  if (!steps.recurrence) return 'Primero la recurrencia y, después, los antecedentes.';
  return steps.background ? 'Las dos anotadas: vuelve a buscar si hace falta.' : 'Los antecedentes, que faltan.';
};

// las enlazadas que trae la foto del CSV: una por cada «|»
export const enlazadas = (relacionadas) => relacionadas.split('|').map((x) => x.trim());
