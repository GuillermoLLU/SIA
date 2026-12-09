import { duracion, duracionConSigno, numero } from '../compartido/ayudantes-formato.js';
import { mediaORaya } from './ayudantes-formato.js';
import { idmttrDelGrupo, tiemposDeEscalado } from './ayudantes-tiempos.js';
import { SIN_JIRA } from './constantes.js';

const fichaSinJira = (t, sinJira, modo) => {
  const on = !!t.ui.escNoJira;
  return t.ch.kpi('Sin Jira', numero(sinJira.length), `${modo.notaSinJira} sin ticket Jira · ${on ? 'clic para quitar el filtro' : 'clic para verlas'}`,
    `mt-clk${on ? ' mt-on' : ''}`, `data-esc-nojira role="button" tabindex="0" aria-pressed="${on}" data-tip="${SIN_JIRA}"`);
};

const idmttrDeLaLista = (m, A, lista, base) => (base.mttr == null ? '—' : duracionConSigno(idmttrDelGrupo(m, A, lista)));

export const cifrasDeEscalados = (t, { lista, A, base, sinJira }, modo) => {
  const { m, ch } = t, { kpi, kpis } = ch, tiempos = tiemposDeEscalado(m, lista);
  const conJira = (x) => (tiempos.n ? `de ${numero(x.n)} con ese dato en Jira` : modo.sinEscaladas);
  const jiraAbierto = tiempos.jiraOpen ? ` · ${numero(tiempos.jiraOpen)} con su Jira aún abierto, hasta hoy` : '';
  return kpis(kpi('Incidencias escaladas', numero(tiempos.n), modo.escaladas), fichaSinJira(t, sinJira, modo),
    kpi('THesc medio', mediaORaya(tiempos.the), conJira(tiempos.the)), kpi('Tesc medio', mediaORaya(tiempos.tes), conJira(tiempos.tes) + jiraAbierto),
    kpi(modo.total[0], mediaORaya(tiempos.total), modo.total[2]),
    kpi('IDMTTR', idmttrDeLaLista(m, A, lista, base), base.mttr == null ? 'sin incidencias en el periodo' : `lo que mueven el MTTR del periodo (${duracion(base.mttr)}, de ${numero(base.n)} incidencias)`));
};
