import { esc } from '../../ui/html.js';
import { cuando } from '../compartido/ayudantes-fechas.js';
import { SIN_NOTAS } from './constantes.js';

export const detalleHtml = (c) => `<details class="iss-rec-detail" data-marca="detalle">
        <summary data-marca="ver-detalle">Ver detalle</summary>
        <p>${esc(c.text)}</p>
        <p>${c.notes ? esc(c.notes) : SIN_NOTAS}</p>
        <small>Creada el ${cuando(c.reported)}</small>
      </details>`;
