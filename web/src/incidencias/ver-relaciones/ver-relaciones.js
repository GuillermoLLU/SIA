import '../compartido/codigo.css';
import '../compartido/subtitulo.css';
import './ver-relaciones.css';
import { abiertasSinRelacionar } from './ayudantes-reglas.js';
import { antecedentesHtml, enlazadasHtml, familiaHtml, grafoHtml, pieHtml, recurrenciaHtml } from './ayudantes-vista.js';

export { abiertasSinRelacionar };

// La pestaña Relaciones: solo informa de los dos pasos del método (la recurrencia, con su grupo como un árbol, y los
// antecedentes); todo se hace con «Buscar relaciones» (buscar-relaciones)
export const relacionesHtml = (issue, r) => `<h4 class="iss-sub">Recurrencia</h4>
    <p class="rel-estado" data-marca="familia">${familiaHtml(r)}</p>
    ${r.group ? grafoHtml(r.group, issue.id) : ''}
    ${enlazadasHtml(issue.related)}
    ${recurrenciaHtml(issue, r, abiertasSinRelacionar(r))}
    <h4 class="iss-sub">Antecedentes</h4>
    ${antecedentesHtml(r)}
    ${pieHtml(r)}`;
