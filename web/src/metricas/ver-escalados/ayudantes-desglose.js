import { agrupacionElegida, selectorDeAgrupar } from './ayudantes-selectores.js';
import { idmttrDelGrupo, tiemposDeEscalado } from './ayudantes-tiempos.js';
import { sinClave } from '../compartido/ayudantes-claves.js';

export const desgloseDeTiempos = (t, { A, cuenta, elegidos }, modo) => {
  const { m, ch } = t, [dim, , titulo, deQue, de] = agrupacionElegida(t.ui);
  const conTiempos = (st, filas) => { st.esc = tiemposDeEscalado(m, filas); st.idm = idmttrDelGrupo(m, A, filas); };
  return ch.card('Desglose de tiempos de escalado', selectorDeAgrupar(dim) + ch.scorecard(dim, modo.grupos,
    { id: `rs-${dim}`, rows: modo.filas(t, A, dim).filter(cuenta), skip: sinClave, extra: conTiempos, refLabel: elegidos.length ? 'Lo elegido' : `Todo lo escalado${de}`, title: titulo,
      n: [modo.Nombre, `Escaladas ${modo.nombre} y su parte del total escalado${de}.`] }),
    { span: 's12', sub: `Lo escalado y ${modo.estado}, ${deQue} Clic en una fila para filtrar.` });
};
