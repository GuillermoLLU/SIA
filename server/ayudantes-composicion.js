export const claveDe = (metodo, partes) => [metodo, ...partes].join(' ');

export const conIdYNumeros = (partes) => partes.map((parte, i) => (i === 0 ? ':id' : parte.replace(/^\d+$/, ':n')));

export const conIdDetras = (partes) => [partes[0], ':id', ...partes.slice(2)];

export const rutaPorForma = (rutas, metodo, partes) => [partes, conIdYNumeros(partes), conIdDetras(partes)].map((forma) => rutas.get(claveDe(metodo, forma))).find(Boolean);
