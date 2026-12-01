import { prefersReducedMotion } from '../../ui/dom.js';
import { esc } from '../../ui/html.js';
import { pickerHtml } from '../../ui/picker.js';
import { alternada, cajasDeVistas, opcionesDeRegla, reglaDe } from './ayudantes.js';
import { CIERRE_MS, VISTAS_DE_SERIE } from './constantes.js';

const entrar = (el) => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));

export const abrirPanel = (host, html) => {
  const el = document.createElement('aside');
  el.className = 'pp-drawer';
  el.innerHTML = `<div class="pp-drawer-in">${html}</div>`;
  host.append(el);
  if (prefersReducedMotion()) el.classList.add('in');
  else entrar(el);
  return el;
};

export const cerrarPanel = (el) => {
  if (!el) return;
  if (prefersReducedMotion() || !el.classList.contains('in')) return el.remove();
  el.classList.remove('in');
  el.classList.add('out');
  el.addEventListener('transitionend', () => el.remove());
  setTimeout(() => el.remove(), CIERRE_MS);
};

const aviso = (n) => `<p class="pp-drawer-note">Se aplica a ${n === 1 ? 'la persona que lo tiene' : `las ${n} personas que lo tienen`}.</p>`;

const marcadoPanel = (rol, reglas, regla) => `<div class="pp-rs-head pp-drawer-head"><input class="settings-input pp-rname" data-rname placeholder="Nombre del rol" aria-label="Nombre del rol" value="${esc(rol?.name || '')}" autocomplete="off" />
        <button class="pp-x" data-role-cancel aria-label="Cerrar">×</button></div>
      <div class="pp-rs-body">
        ${rol && Number(rol.people) ? aviso(Number(rol.people)) : ''}
        <div class="pp-field"><span>Prioriza con</span>${pickerHtml({ id: 'pp-role-rule', name: 'role-rule', value: regla || '', placeholder: 'Regla básica', disabled: !reglas.length, groups: opcionesDeRegla(reglas) })}</div>
        <div class="pp-views" data-rviews></div>
      </div>
      <div class="pp-rs-foot"><span class="pp-msg" data-msg></span><button class="lab-btn" data-role-cancel>Cancelar</button><button class="lab-btn primary" data-role-save>${rol ? 'Guardar' : 'Crear rol'}</button></div>`;

const guardarRol = (p, rol, cambios) => (rol
  ? p.api(`/users/roles/${encodeURIComponent(rol.id)}`, { method: 'PUT', body: cambios })
  : p.api('/users/roles', { method: 'POST', body: cambios }));

const guardar = async (p, panel, rol) => {
  const boton = panel.el.querySelector('[data-role-save]');
  boton.disabled = true;
  try {
    const respuesta = await guardarRol(p, rol, { name: panel.el.querySelector('[data-rname]').value.trim(), views: panel.vistas, rule: p.regla });
    p.toast(respuesta.warning || (rol ? 'Rol guardado' : 'Rol creado'));
    await p.reload();
    p.abrir();
  } catch (error) {
    panel.el.querySelector('[data-msg]').textContent = error.message;
    boton.disabled = false;
  }
};

const pintarVistas = (panel) => {
  panel.el.querySelector('[data-rviews]').innerHTML = cajasDeVistas(panel.vistas);
};

const alternarVista = (panel, evento) => {
  const vista = evento.target.closest('[data-v]')?.dataset.v;
  if (!vista) return;
  panel.vistas = alternada(panel.vistas, vista);
  pintarVistas(panel);
};

export const abrirEditor = (p, rol) => {
  const { rules: reglas } = p.state();
  p.regla = reglaDe(reglas, rol || {})?.id || null;
  p.cerrar();
  const panel = { vistas: [...(rol?.views || VISTAS_DE_SERIE)], el: abrirPanel(p.host, marcadoPanel(rol, reglas, p.regla)) };
  pintarVistas(panel);
  panel.el.querySelector('[data-rviews]').addEventListener('click', (evento) => alternarVista(panel, evento));
  panel.el.querySelector('[data-rname]').focus();
  for (const boton of panel.el.querySelectorAll('[data-role-cancel]')) boton.addEventListener('click', p.cerrar);
  panel.el.querySelector('[data-role-save]').addEventListener('click', () => guardar(p, panel, rol));
};
