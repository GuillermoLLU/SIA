import '../compartido/tarjeta.css';
import '../compartido/codigo.css';
import '../compartido/columna.css';
import '../compartido/fila.css';
import '../compartido/linea.css';
import '../compartido/vacio.css';
import { filaHtml } from './ayudantes-vista.js';
import { A_LA_VISTA, VACIA } from './constantes.js';

export const enCursoHtml = (issues, ahora) => `<section class="iss-card iss-col" data-list="doing" data-marca="en-curso">
            <div class="iss-card-h"><h3>En curso</h3><span>${issues.length}</span></div>
            <div class="iss-items">${issues.slice(0, A_LA_VISTA).map((i) => filaHtml(i, ahora)).join('') || `<p class="iss-empty">${VACIA}</p>`}</div>
          </section>`;
