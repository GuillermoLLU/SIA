import '../compartido/codigo.css';
import '../compartido/fila.css';
import '../compartido/linea.css';
import '../compartido/subtitulo.css';
import '../compartido/vacio.css';
import './ver-relacionadas.css';
import { esc } from '../../ui/html.js';
import { filaHtml } from './ayudantes-fila.js';
import { enlazadas } from './ayudantes-reglas.js';

export const relacionadasHtml = (i, delMismoCentro, ahora) => `${i.related ? `<h4 class="iss-sub">Enlazadas en Remedy</h4><p class="iss-linked" data-marca="enlazadas">${enlazadas(i.related).map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
        <h4 class="iss-sub">Del mismo centro <span class="iss-low">· ${delMismoCentro.length}</span></h4>
        ${delMismoCentro.length ? `<div class="iss-items" data-marca="del-mismo-centro">${delMismoCentro.map((x) => filaHtml(x, ahora)).join('')}</div>` : '<p class="iss-empty">Ninguna otra abierta de este centro.</p>'}
        <h4 class="iss-sub">Parecidas <span class="iss-badge">Por conectar</span></h4>
        <p class="iss-pending">Incidencias de otros centros con el mismo problema y cómo se resolvieron.</p>`;
