export const filasPorLado = (t, filas0, definiciones, par, total) => {
  const filas = t.wide(filas0, definiciones.map(([, , filtro]) => filtro)), porLado = t.m.bySide(filas);
  return [...definiciones.filter(([, cumple]) => filas.some(cumple)).map(([label, cumple, filtro]) => ({ label, x: par(porLado.map((l) => l.filter(cumple))), cls: `mt-clk ${t.focusCls(filtro)}`, attrs: `data-f="${filtro}"` })),
    { label: total, x: par(porLado), cls: 'mt-tot' }];
};
