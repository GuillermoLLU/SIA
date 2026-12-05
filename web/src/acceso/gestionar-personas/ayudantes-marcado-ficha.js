import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { pickerHtml } from '../../ui/picker.js';
import { ago } from '../../ui/time.js';
import { pideClaveNueva, reglaDe } from './ayudantes-equipo.js';
import { cajasDeVistas, campoClave, marcadoProyectos, opcionesDeRegla, opcionesDeRol } from './ayudantes-piezas.js';

const marcadoBorrado = (preguntar) => (!preguntar ? '' : `<div class="pp-foot-open" title="No se puede deshacer: para cortarle el acceso sin borrarla, desactívala">
        <input class="settings-input" data-foot-confirm placeholder="Escribe su email para borrarla" autocomplete="off" spellcheck="false" />
        <div class="pp-foot-acts"><span class="pp-msg" data-foot-msg></span><button class="lab-btn" data-foot-cancel>Cancelar</button><button class="lab-btn pp-danger-solid" data-foot-ok>Borrar persona</button></div></div>`);

const marcadoCreada = (creada) => `<div class="pp-newpw" title="Pásaselos por un canal seguro"><span class="pp-k">Datos de acceso</span>
            <div class="pp-pw"><input class="settings-input" data-copy="email" value="${esc(creada.email)}" readonly /><button type="button" class="lab-btn" data-copy-of="email">Copiar</button></div>
            <div class="pp-pw"><input class="settings-input" data-copy="pw" value="${esc(creada.pw)}" readonly /><button type="button" class="lab-btn" data-copy-of="pw">Copiar</button></div>
            <button type="button" class="pp-act" data-copy-both>Copiar los dos</button>${creada.warning ? `<p class="pp-msg">${esc(creada.warning)}</p>` : ''}</div>`;

const marcadoAcciones = (borrador, preguntar) => `<div class="pp-profile-acts">
            <button type="button" class="pp-act${pideClaveNueva(borrador) ? ' on' : ''}" data-new-pw>Contraseña nueva</button>
            <button type="button" class="pp-act danger${preguntar ? ' on' : ''}" data-foot="delete">Borrar persona</button>
          </div>${marcadoBorrado(preguntar)}`;

const marcadoGuardar = (sucio) => `<div class="pp-save${sucio ? ' dirty' : ''}"><span class="pp-msg" data-save-msg></span><button type="button" class="lab-btn" data-discard${sucio ? '' : ' disabled'}>Descartar</button><button type="button" class="lab-btn primary" data-save${sucio ? '' : ' disabled'}>Guardar cambios</button></div>`;

const marcadoPropiedades = (borrador, propia, { roles, reglas }) => `<dl class="pp-props">
            <div><dt>Rol</dt><dd>${pickerHtml({ id: 'pp-role', name: 'role', value: borrador.role_id || '', placeholder: 'Personalizado', disabled: propia, groups: opcionesDeRol(roles) })}</dd></div>
            <div><dt>Prioridad</dt><dd>${pickerHtml({ id: 'pp-rule', name: 'rule', value: reglaDe(reglas, borrador)?.id || '', placeholder: 'Regla básica', disabled: propia || !reglas.length, groups: opcionesDeRegla(reglas) })}</dd></div>
            <div><dt>Acceso</dt><dd><div class="pp-access"><span>${borrador.active ? 'Puede entrar' : 'Sin acceso'}</span><button type="button" class="sw" role="switch" aria-checked="${borrador.active}" data-access aria-label="${borrador.active ? 'Desactivar acceso' : 'Reactivar acceso'}"${propia ? ' disabled' : ''}><span class="knob"></span></button></div></dd></div>
          </dl>`;

export const marcadoFicha = ({ persona, propia, borrador, sucio, creada, preguntar, roles, reglas, base }) => `
      <div class="pp-cols">
        <aside class="pp-profile">
          <div class="pp-id">
            <span class="pp-av${borrador.active ? '' : ' off'}">${esc(initials(persona.name))}</span>
            <h3>${esc(persona.name)}${propia ? ' (tú)' : ''}</h3>
            <p>${esc(persona.email)}</p>
            <p class="pp-id-seen">Último acceso ${ago(persona.last_sign_in_at)}</p>
          </div>
          ${marcadoPropiedades(borrador, propia, { roles, reglas })}
          ${creada?.id === persona.id ? marcadoCreada(creada) : ''}
          ${pideClaveNueva(borrador) ? `<div class="pp-newpw" title="Sustituye a la actual y cierra sus sesiones; al entrar se le pedirá cambiarla"><span class="pp-k">Contraseña nueva</span>${campoClave(borrador.pw, 'data-edit-pw')}</div>` : ''}
          ${propia ? '' : marcadoAcciones(borrador, preguntar)}
        </aside>
        <div class="pp-perms">
          <div class="pp-perms-body">
            <section class="pp-sec"><h4 class="pp-sec-h">Vistas</h4><div class="pp-views">${cajasDeVistas(borrador.views, 'data-view', propia)}</div></section>
            <section class="pp-sec"><h4 class="pp-sec-h">Conocimiento</h4>${marcadoProyectos(base, borrador.kn, 'data-g', propia)}</section>
          </div>
          ${propia ? '' : marcadoGuardar(sucio)}
        </div>
      </div>`;
