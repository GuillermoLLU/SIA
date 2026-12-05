import { duracion } from '../compartido/ayudantes-formato.js';
import { tituloTrasElGuion } from '../compartido/ayudantes-sabana.js';
import { COLUMNAS_DE_LA_SABANA } from '../compartido/constantes-sabana.js';

const compartida = (nombre) => COLUMNAS_DE_LA_SABANA.find(([n]) => n === nombre);

const columnas = (m, modo) => [compartida('Incidencia'), ['Título', (mm, i) => tituloTrasElGuion(mm.C.su[i])], ['Problema común', (mm, i) => mm.DIMS.pc.label(mm.DIMS.pc.get(i))], compartida('Módulo'),
  compartida('Prioridad'), ...(modo.ahora ? [compartida('Estado')] : []), compartida('Responsable'), compartida('Centro'), [modo.ahora ? 'Antigüedad' : 'Tiempo de resolución', (mm, i) => duracion(modo.total(m, i)), 'num']];

export const prepararLaSabana = (t, filas, modo) => {
  const { m } = t, lista = m.bySide(modo.ahora ? m.today() : filas)[m.CO()[0]].filter((i) => modo.cuenta(m, i)).sort((a, b) => modo.total(m, b) - modo.total(m, a));
  t.ui.timesSheet = { list: lista, cols: columnas(m, modo) };
};
