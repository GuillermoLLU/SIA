import { enEspanol } from '../compartido/ayudantes-formato.js';
import { tituloTrasElGuion } from '../compartido/ayudantes-sabana.js';
import { COLUMNAS_DE_LA_SABANA } from '../compartido/constantes-sabana.js';

const columna = (c) => {
  if (c[0] === 'Título') return ['Título', (mm, i) => tituloTrasElGuion(mm.C.su[i])];
  return c[0] === 'Estado' ? ['Estado', (mm, i) => enEspanol(mm.DI.status[mm.C.st[i]])] : c;
};

export const ponerLaSabana = (t) => {
  const { m } = t;
  t.ui.hoySheet = { list: m.today().filter((i) => m.OPEN[i]).sort((a, b) => m.C.rep[a] - m.C.rep[b]).reverse(), cols: COLUMNAS_DE_LA_SABANA.map(columna) };
};
