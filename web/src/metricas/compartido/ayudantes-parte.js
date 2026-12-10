export const parte = (filas, cumple) => (filas.length ? filas.filter(cumple).length / filas.length : 0);
