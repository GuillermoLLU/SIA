import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { pickerHtml } from '../../ui/picker.js';
import { reglaDe } from './ayudantes-equipo.js';
import { cajasDeVistas, campoClave, marcadoProyectos, opcionesDeRegla, opcionesDeRol } from './ayudantes-piezas.js';

export const marcadoAlta = ({ alta, roles, reglas, base }) => `
      <div class="pp-cols">
        <aside class="pp-profile">
          <div class="pp-id" data-marca="identidad-del-alta">
            <span class="pp-av" data-new-av>${esc(initials(alta.name))}</span>
            <input class="pp-id-input pp-id-name" data-new="name" value="${esc(alta.name)}" placeholder="NOMBRE Y APELLIDOS" aria-label="Nombre" autocomplete="off" />
            <input class="pp-id-input" data-new="email" type="email" value="${esc(alta.email)}" placeholder="nombre@empresa.com" aria-label="Email" autocomplete="off" spellcheck="false" />
          </div>
          <dl class="pp-props">
            <div><dt>Rol</dt><dd data-marca="rol-del-alta">${pickerHtml({ id: 'pp-new-role', name: 'new-role', value: alta.role_id || '', placeholder: 'Personalizado', groups: opcionesDeRol(roles) })}</dd></div>
            <div><dt>Prioridad</dt><dd data-marca="regla-del-alta">${pickerHtml({ id: 'pp-new-rule', name: 'new-rule', value: reglaDe(reglas, alta)?.id || '', placeholder: 'Regla básica', disabled: !reglas.length, groups: opcionesDeRegla(reglas) })}</dd></div>
          </dl>
          <div class="pp-newpw" data-marca="contrasena-inicial" title="Se le pedirá cambiarla al entrar por primera vez"><span class="pp-k" data-marca="titulo-de-la-clave">Contraseña inicial</span>${campoClave(alta.pw, 'data-new="pw"')}</div>
        </aside>
        <div class="pp-perms">
          <div class="pp-perms-body">
            <section class="pp-sec"><h4 class="pp-sec-h">Vistas</h4><div class="pp-views" data-marca="vistas">${cajasDeVistas(alta.views, 'data-new-view')}</div></section>
            <section class="pp-sec"><h4 class="pp-sec-h">Conocimiento</h4>${marcadoProyectos(base, alta.kn, 'data-new-g')}</section>
          </div>
          <div class="pp-save dirty" data-marca="pie-del-alta"><span class="pp-remedy" data-marca="vinculo-con-remedy" data-tono="${esc(alta.vinculo.tono)}" title="${esc(alta.vinculo.texto)}"><span class="pp-remedy-txt">${esc(alta.vinculo.texto)}</span></span><span class="pp-msg" data-new-msg></span><button type="button" class="lab-btn" data-new-cancel>Cancelar</button><button type="button" class="lab-btn primary" data-new-ok>Dar de alta</button></div>
        </div>
      </div>`;
