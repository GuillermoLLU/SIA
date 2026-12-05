export const supuesto = (usual, ms) => Math.max(usual - ms / 1000, usual * 0.15);

export const porcentaje = (elapsed, s) => Math.min(99, Math.floor((100 * elapsed) / (elapsed + s * 1000)));

export const quedaTexto = (s) => {
  if (s < 10) return 'Casi está';
  if (s < 60) return `Quedan unos ${Math.ceil(s / 5) * 5} s`;
  const min = Math.round(s / 60);
  return min === 1 ? 'Queda un minuto, más o menos' : `Quedan unos ${min} min`;
};
