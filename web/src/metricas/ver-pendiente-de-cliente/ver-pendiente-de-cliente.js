import './ver-pendiente-de-cliente.css';
import { esc } from '../../ui/html.js';
import { numero } from '../compartido/ayudantes-formato.js';
import { cifras } from './ayudantes-cifras.js';
import { columnas } from './ayudantes-columnas.js';
import { filtroDe } from './ayudantes-filtros.js';
import { porGrupo } from './ayudantes-grupos.js';
import { motivos } from './ayudantes-motivos.js';
import { estaEsperandoAlCliente, hayNotas } from './ayudantes-pendiente.js';
import { DATOS_ANTIGUOS } from './constantes.js';
import { mttrDe } from '../compartido/ayudantes-mttr.js';

const filtrado = (filtro, lista, todas) => (filtro ? `<p class="mt-note" data-marca="sabana-filtrada">Filtrado: ${numero(lista.length)} de ${numero(todas.length)}, ${esc(filtro[1])} (lo que exporta la sábana). <button class="mt-jc-clear" data-cli-f="">Quitar filtro</button></p>` : '');

export const crearPestanaPendienteDeCliente = (t) => (filas) => {
  const { m, ui } = t, lados = m.bySide(m.today()).map((l) => l.filter((i) => estaEsperandoAlCliente(m, i)));
  const todas = [...lados[m.CO()[0]]].sort((a, b) => m.C.rep[a] - m.C.rep[b]), filtro = filtroDe(m, ui.cliFilter), lista = filtro ? todas.filter(filtro[0]) : todas;
  ui.cliSheet = { list: lista, cols: columnas(m, mttrDe(m, filas)) };
  return t.grid(t.ask('cliente'), hayNotas(m) ? '' : DATOS_ANTIGUOS, cifras(t, lados, filas), motivos(t, todas), porGrupo(t, 'mo', 'Por módulo afectado', 'Módulo'), porGrupo(t, 'ce', 'Por centro', 'Centro'), filtrado(filtro, lista, todas));
};
