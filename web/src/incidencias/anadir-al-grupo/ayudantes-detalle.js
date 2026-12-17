import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { SIN_NOTAS } from './constantes.js';

export const detalleHtml = (c) => `<details class="iss-grp-detail" data-marca="detalle">
        <summary data-marca="ver-detalle">Ver detalle</summary>
        <p>${esc(c.text)}</p>
        ${c.notes ? `<p data-traducir="${esc(c.id)}" data-marca="nota-del-centro"></p>` : `<p>${SIN_NOTAS}</p>`}
        <small>Creada el ${cuando(c.reported)}</small>
      </details>`;
