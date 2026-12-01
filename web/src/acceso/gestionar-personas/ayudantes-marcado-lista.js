import { esc } from '../../ui/html.js';
import { initials } from '../../ui/initials.js';
import { pickerHtml } from '../../ui/picker.js';
import { chipsDeFiltro, nombreDeRol, proyectosDe, reglaDe } from './ayudantes-equipo.js';

export const marcadoEsqueleto = (conMetricas) => `
    <div class="pp-tools">
      <input class="settings-input" data-q placeholder="Buscar por nombre o email" aria-label="Buscar persona" />
      <span class="pp-filter" data-chips></span>
      <span class="pp-tools-right">
        <button class="pp-switch-view" data-act="roles">Roles</button>
        ${conMetricas ? '<button class="pp-switch-view" data-metrics>Métricas equipo</button>' : ''}
        <button class="lab-btn primary" data-act="new">+ Nueva persona</button>
      </span>
    </div>
    <div class="pp-body" data-body>
      <div class="pp-list" data-list></div>
      <section class="pp-screen pp-person" data-person-screen hidden></section>
      <section class="pp-screen" data-roles-screen hidden></section>
    </div>`;

export const marcadoFiltro = (filtro, roles) => pickerHtml({ id: 'pp-filter', name: 'filter', value: filtro, inline: true, groups: [{ options: chipsDeFiltro(roles).map(([value, label]) => ({ value, label })) }] });

const etiquetasDeProyectos = (persona, base) => {
  const nombres = proyectosDe(persona).map((id) => base?.groups?.find((grupo) => grupo.id === id)?.name).filter(Boolean);
  return nombres.length ? nombres.map((nombre) => `<span class="pp-tag">${esc(nombre)}</span>`).join('') : '<span class="pp-tag none">Sin conocimiento</span>';
};

const fila = (persona, { yo, roles, reglas, base }) => `<button type="button" class="pp-row${persona.active ? '' : ' off'}" data-id="${esc(persona.id)}">
        <span class="pp-av">${esc(initials(persona.name))}</span>
        <span class="pp-who"><b>${esc(persona.name)}${persona.id === yo ? ' (tú)' : ''}</b><span>${esc(persona.email)}</span></span>
        <span class="pp-cell${persona.role_id ? '' : ' low'}">${esc(nombreDeRol(roles, persona))}</span>
        <span class="pp-cell">${esc(reglaDe(reglas, persona)?.label || 'Regla básica')}</span>
        <span class="pp-kn">${etiquetasDeProyectos(persona, base)}</span>
        <span class="pp-state ${persona.active ? 'on' : 'off'}">${persona.active ? 'Puede entrar' : 'Sin acceso'}</span>
      </button>`;

export const marcadoLista = (filas, contexto) => `<div class="pp-row hd"><span></span><span>Persona</span><span>Rol</span><span>Prioridad</span><span>Conocimiento</span><span>Acceso</span></div>`
  + (filas.length ? filas.map((persona) => fila(persona, contexto)).join('') : '<div class="pp-empty">Nadie coincide con la búsqueda.</div>');
