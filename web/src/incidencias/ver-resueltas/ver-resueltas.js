import '../compartido/tarjeta.css';
import '../compartido/codigo.css';
import '../compartido/columna.css';
import '../compartido/fila.css';
import '../compartido/linea.css';
import '../compartido/vacio.css';
import { filaHtml } from './ayudantes-vista.js';
import { A_LA_VISTA, VACIA } from './constantes.js';

export const resueltasHtml = (issues) => `<section class="iss-card iss-col" data-list="resolved" data-marca="resueltas">
            <div class="iss-card-h"><h3>Resueltas recientes</h3><span>${issues.length}</span></div>
            <div class="iss-items">${issues.slice(0, A_LA_VISTA).map(filaHtml).join('') || `<p class="iss-empty">${VACIA}</p>`}</div>
          </section>`;
