import { esc } from '../../ui/html.js';

export const cuerpoHtml = ({ children, skipped }) => `<p class="iss-dlg-p" data-marca="hijas-por-resolver">Se abrirán por orden para resolverlas una a una: ${children.map(esc).join(', ')}.</p>${skipped.length ? `<p class="iss-dlg-p" data-marca="hijas-saltadas">Se saltan, porque no son tuyas o ya no están abiertas: ${skipped.map(esc).join(', ')}.</p>` : ''}`;
