import '../compartido/caja-de-texto.css';
import '../compartido/subtitulo.css';
import './detalle-de-la-issue.css';
import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { pasoHtml } from './ayudantes-vista.js';

export const detalleHtml = (i) => `<h4 class="iss-sub">Lo que dice el centro <span class="iss-low">· ${cuando(i.reported)}</span></h4>
        <div class="iss-notes">${esc(i.notes || 'Sin descripción.')}</div>
        ${i.resolution ? `<h4 class="iss-sub">Resolución en Remedy</h4><div class="iss-notes">${esc(i.resolution)}</div>` : ''}
        <div class="iss-facts">
          <div><h4 class="iss-sub">Ficha</h4>
            <dl class="iss-kv">
              <dt>Categoría</dt><dd>${esc(i.category || '—')}</dd>
              <dt>Tipo de incidencia</dt><dd data-marca="tipo-de-incidencia">${esc(i.incidentType || '—')}</dd>
              <dt>Grupo</dt><dd>${esc(i.group || '—')}</dd>
              <dt>Responsable</dt><dd>${esc(i.assignee || 'Nadie en Remedy')}</dd>
              <dt>Reportada</dt><dd>${cuando(i.reported)}</dd>
              <dt>Último cambio</dt><dd>${cuando(i.modified)}</dd>
              ${i.vendorTicket ? `<dt>Ticket proveedor</dt><dd>${esc(i.vendorTicket)}</dd>` : ''}
            </dl>
          </div>
          <div><h4 class="iss-sub">Historial</h4>
            <ol class="iss-tl" data-marca="historial">${i.changes.map(pasoHtml).join('') || '<li>Sin cambios de estado.</li>'}</ol>
          </div>
        </div>`;
