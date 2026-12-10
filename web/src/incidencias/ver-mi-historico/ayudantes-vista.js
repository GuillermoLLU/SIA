import { esc } from '../../ui/html.js';
import { barrasDe, diaConCerosDe, diaDe } from './ayudantes-reglas.js';

const semanaHtml = ({ week, sga, sisu, total, sgaPct, sisuPct }) => `<div class="iss-week" data-marca="semana" title="Semana del ${esc(diaConCerosDe(week))}: ${esc(total)} (SGA ${esc(sga)}, SISU ${esc(sisu)})">
          <span>${diaDe(week)}</span><div class="iss-week-bar"><i style="width:${sgaPct}%"></i><i class="sisu" style="width:${sisuPct}%"></i></div><small>${esc(total || '')}</small></div>`;

export const semanasHtml = (semanas) => `<div class="iss-weeks" role="img" aria-label="Incidencias cogidas por semana, últimas ${semanas.length} semanas">
      ${barrasDe(semanas).map(semanaHtml).join('')}
    </div>`;
