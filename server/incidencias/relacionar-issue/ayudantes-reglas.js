import { conTexto } from '../compartido/con-texto.js';
import { ID_DE_ISSUE } from '../compartido/constantes.js';
import { CERRADA, CODIGO_RARO, DOS_FAMILIAS, ESTA_CERRADA, LA_MISMA, NO_ESTA, PADRE_CERRADA, PADRE_FUERA, SIN_CODIGO, YA_EN_LA_FAMILIA } from './constantes.js';

export const problemaDelCodigo = (id, otra, porId) => {
  if (!conTexto(otra)) return SIN_CODIGO;
  const codigo = otra.trim();
  if (!ID_DE_ISSUE.test(codigo)) return CODIGO_RARO;
  if (codigo === id) return LA_MISMA;
  if (!porId.has(codigo)) return NO_ESTA;
  return [id, codigo].some((cual) => porId.get(cual).status === CERRADA) ? ESTA_CERRADA : null;
};

export const problemaDeLasFamilias = (mia, suya) => {
  if (mia && suya) return mia.parent.id === suya.parent.id ? YA_EN_LA_FAMILIA : DOS_FAMILIAS;
  const padre = (mia ?? suya)?.parent;
  if (!padre) return null;
  if (!padre.inPhoto) return PADRE_FUERA;
  return padre.status === CERRADA ? PADRE_CERRADA : null;
};

export const porNacimiento = (a, b) => a.reported.localeCompare(b.reported) || a.id.localeCompare(b.id);
