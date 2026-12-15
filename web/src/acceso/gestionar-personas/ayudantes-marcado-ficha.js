import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { pickerHtml } from '../../ui/picker.js';
import { ago } from '../../ui/time.js';
import { pideClaveNueva, reglaDe } from './ayudantes-equipo.js';
import { cajasDeVistas, campoClave, marcadoProyectos, opcionesDeRegla, opcionesDeRol } from './ayudantes-piezas.js';

const marcadoBorrado = (preguntar) => (!preguntar ? '' : `<div class="pp-foot-open" data-marca="confirmar-el-borrado" title="No se puede deshacer: para cortarle el acceso sin borrarla, desactívala">
        <input class="settings-input" data-foot-confirm placeholder="Escribe su email para borrarla" autocomplete="off" spellcheck="false" />
        <div class="pp-foot-acts"><span class="pp-msg" data-foot-msg></span><button class="lab-btn" data-foot-cancel>Cancelar</button><button class="lab-btn pp-danger-solid" data-foot-ok>Borrar persona</button></div></div>`);

const marcadoCreada = (creada) => `<div class="pp-newpw" data-marca="datos-de-acceso" title="Pásaselos por un canal seguro"><span class="pp-k" data-marca="titulo-de-la-clave">Datos de acceso</span>
            <div class="pp-pw"><input class="settings-input" data-copy="email" value="${esc(creada.email)}" readonly /><button type="button" class="lab-btn" data-copy-of="email">Copiar</button></div>
            <div class="pp-pw"><input class="settings-input" data-copy="pw" value="${esc(creada.pw)}" readonly /><button type="button" class="lab-btn" data-copy-of="pw">Copiar</button></div>
            <button type="button" class="pp-act" data-copy-both>Copiar los dos</button>${creada.warning ? `<p class="pp-msg" data-marca="aviso-de-los-datos-de-acceso">${esc(creada.warning)}</p>` : ''}</div>`;

const marcadoAcciones = (borrador, preguntar) => `<div class="pp-profile-acts" data-marca="acciones-de-la-ficha">
            <button type="button" class="pp-act${pideClaveNueva(borrador) ? ' on' : ''}" data-new-pw>Contraseña nueva</button>
            <button type="button" class="pp-act danger${preguntar ? ' on' : ''}" data-foot="delete">Borrar persona</button>
          </div>${marcadoBorrado(preguntar)}`;

const marcadoGuardar = (sucio) => `<div class="pp-save${sucio ? ' dirty' : ''}" data-marca="pie-de-la-ficha"><span class="pp-msg" data-save-msg></span><button type="button" class="lab-btn" data-discard${sucio ? '' : ' disabled'}>Descartar</button><button type="button" class="lab-btn primary" data-save${sucio ? '' : ' disabled'}>Guardar cambios</button></div>`;

const marcadoPropiedades = (borrador, propia, { roles, reglas }) => `<dl class="pp-props">
            <div><dt data-marca="etiqueta-de-propiedad">Rol</dt><dd data-marca="rol-de-la-ficha">${pickerHtml({ id: 'pp-role', name: 'role', value: borrador.role_id || '', placeholder: 'Personalizado', disabled: propia, groups: opcionesDeRol(roles) })}</dd></div>
            <div><dt data-marca="etiqueta-de-propiedad">Prioridad</dt><dd data-marca="regla-de-la-ficha">${pickerHtml({ id: 'pp-rule', name: 'rule', value: reglaDe(reglas, borrador)?.id || '', placeholder: 'Regla básica', disabled: propia || !reglas.length, groups: opcionesDeRegla(reglas) })}</dd></div>
            <div><dt data-marca="etiqueta-de-propiedad">Acceso</dt><dd><div class="pp-access" data-marca="acceso-de-la-ficha"><span>${borrador.active ? 'Puede entrar' : 'Sin acceso'}</span><button type="button" class="sw" role="switch" aria-checked="${borrador.active}" data-access aria-label="${borrador.active ? 'Desactivar acceso' : 'Reactivar acceso'}"${propia ? ' disabled' : ''}><span class="knob"></span></button></div></dd></div>
          </dl>`;

export const marcadoFicha = ({ persona, propia, borrador, sucio, creada, preguntar, roles, reglas, base }) => `
      <div class="pp-cols">
        <aside class="pp-profile" data-marca="perfil-de-la-ficha">
          <div class="pp-id" data-marca="identidad-de-la-ficha">
            <span class="pp-av${borrador.active ? '' : ' off'}" data-marca="avatar-de-la-ficha">${esc(initials(persona.name))}</span>
            <h3 data-marca="nombre-de-la-ficha">${esc(persona.name)}${propia ? ' (tú)' : ''}</h3>
            <p>${esc(persona.email)}</p>
            <p class="pp-id-seen">Último acceso ${ago(persona.last_sign_in_at)}</p>
          </div>
          ${marcadoPropiedades(borrador, propia, { roles, reglas })}
          ${creada?.id === persona.id ? marcadoCreada(creada) : ''}
          ${pideClaveNueva(borrador) ? `<div class="pp-newpw" data-marca="contrasena-nueva" title="Sustituye a la actual y cierra sus sesiones; al entrar se le pedirá cambiarla"><span class="pp-k" data-marca="titulo-de-la-clave">Contraseña nueva</span>${campoClave(borrador.pw, 'data-edit-pw')}</div>` : ''}
          ${propia ? '' : marcadoAcciones(borrador, preguntar)}
        </aside>
        <div class="pp-perms" data-marca="permisos-de-la-ficha">
          <div class="pp-perms-body">
            <section class="pp-sec"><h4 class="pp-sec-h">Vistas</h4><div class="pp-views" data-marca="vistas">${cajasDeVistas(borrador.views, 'data-view', propia)}</div></section>
            <section class="pp-sec"><h4 class="pp-sec-h">Conocimiento</h4>${marcadoProyectos(base, borrador.kn, 'data-g', propia)}</section>
          </div>
          ${propia ? '' : marcadoGuardar(sucio)}
        </div>
      </div>`;
