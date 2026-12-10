import './ver-mis-cifras.css';
import { aTiempo, enCoger } from './ayudantes-reglas.js';
import { cifraHtml } from './ayudantes-vista.js';

export const cifrasHtml = (historico, libres) => `<div class="iss-kpis" data-marca="mis-cifras">
            ${cifraHtml('cogidas-por-semana', 'Cogidas por semana', historico.perWeek, `media de las últimas ${historico.weeks.length} semanas`)}
            ${cifraHtml('cogidas-a-tiempo', 'Cogidas a tiempo', aTiempo(historico), 'críticas en 15 min, altas en 2 h')}
            ${cifraHtml('tiempo-en-coger', 'Tiempo medio en coger', enCoger(historico), 'desde que entra la issue')}
            ${cifraHtml('tiempo-de-resolucion', 'Tiempo típico de resolución', '—', 'cuando se resuelva desde SIA')}
            ${cifraHtml('cola', 'Cola', libres, 'sin coger, de lo que puedes llevar')}
          </div>`;
