import { familiaDe } from '../compartido/familia.js';
import { porNacimiento, problemaDeLasFamilias, problemaDelCodigo } from './ayudantes-reglas.js';

export const enlaceNuevo = (id, otra, issues, deSia) => {
  const porId = new Map(issues.map((issue) => [issue.id, issue]));
  const delCodigo = problemaDelCodigo(id, otra, porId);
  if (delCodigo) return { error: delCodigo };
  const codigo = otra.trim();
  const mia = familiaDe(id, issues, deSia);
  const suya = familiaDe(codigo, issues, deSia);
  const deLasFamilias = problemaDeLasFamilias(mia, suya);
  if (deLasFamilias) return { error: deLasFamilias };
  if (mia) return { padre: mia.parent.id, hija: codigo };
  if (suya) return { padre: suya.parent.id, hija: id };
  const [padre, hija] = [porId.get(id), porId.get(codigo)].sort(porNacimiento);
  return { padre: padre.id, hija: hija.id };
};
