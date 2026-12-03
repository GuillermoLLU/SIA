import { esc } from '../../ui/html.js';
import { peoplePicker, pickerHtml } from '../../ui/picker.js';
import { EQUIPOS } from './constantes.js';
import { MODOS } from './constantes-iconos.js';

const gruposDeEquipos = () => [...new Set(EQUIPOS.map((equipo) => equipo.group))]
  .map((grupo) => ({ label: grupo, options: EQUIPOS.filter((equipo) => equipo.group === grupo).map((equipo) => ({ value: equipo.id, label: equipo.name })) }));

const botonDeModo = (modo) => `<button type="button" data-transfer-mode="${modo}" aria-pressed="${modo === 'person'}"><i>${MODOS[modo].icon}</i>${MODOS[modo].label}</button>`;

export const formularioHtml = (id, { companeros, nadie }) => `<form class="iss-act-form" data-act-form="transfer" novalidate>
    <header><h3>Traspasar la issue</h3><span>${esc(id)}</span></header>
    <input type="hidden" name="mode" value="person">
    <div class="tr-seg" role="group" aria-label="A quién se traspasa">${Object.keys(MODOS).map(botonDeModo).join('')}</div>
    <div class="iss-field" data-transfer-pane="person"><span>Compañero</span>${peoplePicker({ id: 'iss-f-to', name: 'to', people: companeros, empty: nadie })}</div>
    <div class="iss-field" data-transfer-pane="team" hidden><span>Equipo</span>${pickerHtml({ id: 'iss-f-team', name: 'team', placeholder: 'Elige el equipo', groups: gruposDeEquipos() })}</div>
    <label class="iss-field" for="iss-f-comment"><span>Motivo</span><textarea id="iss-f-comment" name="comment" rows="5" data-marca="motivo-del-traspaso"></textarea></label>
    <p class="iss-act-err" data-marca="error-del-traspaso" hidden></p>
    <footer><button type="button" class="lab-btn" data-act-cancel>Cancelar</button><button type="submit" class="lab-btn primary" data-marca="traspasar">Traspasar</button></footer>
  </form>`;
