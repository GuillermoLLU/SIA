import { DIA } from '../compartido/constantes-tiempo.js';

const atendidas = (C, i, tipos) => [...(tipos.includes('res') ? C.eR?.[i] || [] : []), ...(tipos.includes('ven') ? C.eV?.[i] || [] : []), ...(tipos.includes('cli') ? C.eC?.[i] || [] : [])];

const elMismoDia = (C, i, d) => {
  if ((C.eR?.[i] || []).includes(d)) return 'res';
  if ((C.eV?.[i] || []).includes(d)) return 'ven';
  return (C.eC?.[i] || []).includes(d) ? 'cli' : null;
};

export const flujoDeCadaDia = (m, filas, d0, n, tipos = ['res', 'ven', 'cli']) => {
  const { C } = m, dia0 = Math.floor(d0 / DIA), cero = () => new Array(n).fill(0);
  const flujo = { inc: cero(), res: cero(), ven: cero(), cli: cero(), bkl: cero() };
  for (const i of filas) {
    const d = Math.floor(C.rep[i] / DIA), j = d - dia0;
    for (const e of new Set(atendidas(C, i, tipos))) if (e > d && e - dia0 >= 0 && e - dia0 < n) flujo.bkl[e - dia0]++;
    if (j < 0 || j >= n) continue;
    flujo.inc[j]++;
    const tipo = elMismoDia(C, i, d);
    if (tipo) flujo[tipo][j]++;
  }
  return flujo;
};
