export const estadoDelPaso = (n, actual, visto, guardado) => {
  if (n === actual) return 'actual';
  if (n === 1 || (guardado && n < actual)) return 'hecho';
  return n <= visto ? 'abierto' : 'cerrado';
};

export const avisoDeAnadir = ({ added, holder }) => `${added.length === 1 ? 'Añadida 1 incidencia' : `Añadidas ${added.length} incidencias`} al grupo, en la mesa de ${holder}. En Remedy queda pendiente.`;

export const hijasEnTexto = (cuantas) => (cuantas === 1 ? '1 hija' : `${cuantas} hijas`);
