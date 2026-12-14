import { esc } from '../../ui/html.js';
import { peoplePicker, pickerHtml } from '../../ui/picker.js';
import { criticidadHtml, origenHtml } from '../compartido/ayudantes-piezas.js';
import { EQUIPOS, NADIE } from './constantes.js';
import { MODOS } from './constantes-iconos.js';

export const botonHtml = () => '<button type="button" class="tv-open" data-marca="abrir-traspasar-varias">Traspasar</button>';

const filaHtml = (i) => `<label class="tv-row" data-tv-fila>
      <input type="checkbox" data-tv-issue="${esc(i.id)}">
      <span class="tv-body">
        <span class="iss-line">${criticidadHtml(i.priority)}<span class="iss-code" data-tv-centro>${esc(i.center || '—')}</span>${origenHtml(i)}<span class="tv-id">${esc(i.id)}</span></span>
        <span class="iss-text" data-tv-texto>${esc(i.text)}</span>
      </span>
    </label>`;

const grupoHtml = (titulo, issues, vacio) => `<section class="tv-group">
      <h4 data-tv-titulo>${titulo}<span>${issues.length}</span></h4>
      <div class="tv-rows">${issues.length ? issues.map(filaHtml).join('') : `<p class="tv-empty" data-tv-vacio>${vacio}</p>`}</div>
    </section>`;

const gruposDeEquipos = () => [...new Set(EQUIPOS.map((equipo) => equipo.group))]
  .map((grupo) => ({ label: grupo, options: EQUIPOS.filter((equipo) => equipo.group === grupo).map((equipo) => ({ value: equipo.id, label: equipo.name })) }));

const botonDeModo = (modo) => `<button type="button" data-tv-mode="${modo}" aria-pressed="${modo === 'person'}"><i>${MODOS[modo].icon}</i>${MODOS[modo].label}</button>`;

const destinoHtml = (companeros) => `<section class="tv-group tv-dest">
      <h4 data-tv-titulo>Traspasar a</h4>
      <div class="tv-dest-body">
        <input type="hidden" name="mode" value="person">
        <div class="tv-seg" role="group" aria-label="A quién se traspasa">${Object.keys(MODOS).map(botonDeModo).join('')}</div>
        <div class="iss-field" data-tv-pane="person"><span>Compañero</span>${peoplePicker({ id: 'tv-f-to', name: 'to', people: companeros, empty: NADIE })}</div>
        <div class="iss-field" data-tv-pane="team" hidden><span>Equipo</span>${pickerHtml({ id: 'tv-f-team', name: 'team', placeholder: 'Elige el equipo', groups: gruposDeEquipos() })}</div>
        <label class="iss-field tv-reason" for="tv-f-comment"><span>Motivo</span><textarea id="tv-f-comment" name="comment" data-marca="motivo-del-traspaso-de-varias"></textarea></label>
        <p class="iss-act-err" data-marca="error-del-traspaso-de-varias" hidden></p>
      </div>
    </section>`;

export const ventanaHtml = ({ enCurso, escaladas, companeros }) => `<div class="iss-modal" data-marca="ventana-de-traspasar-varias">
    <form class="iss-act-form tv-form" data-act-form="transfer-many" novalidate aria-label="Traspasar varias">
      <header><h3>Traspasar varias</h3><label class="tv-all"><input type="checkbox" data-tv-all>Seleccionar todo</label><span class="tv-count"><b data-tv-count>0</b> seleccionadas</span></header>
      <div class="tv-list">
        ${grupoHtml('En curso', enCurso, 'Nada en curso.')}
        ${grupoHtml('Mis escaladas', escaladas, 'Nada esperando a otros.')}
        ${destinoHtml(companeros)}
      </div>
      <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="traspasar-varias" disabled>Traspasar</button></footer>
    </form>
  </div>`;
