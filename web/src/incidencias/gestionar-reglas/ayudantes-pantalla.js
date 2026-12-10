import { borradorDe, hayCambios } from './ayudantes-reglas.js';
import { pantallaHtml, sinCargarHtml } from './ayudantes-vista.js';
import { REGLA_NUEVA, RUTA } from './constantes.js';

export const pintar = (p) => {
  p.host.innerHTML = pantallaHtml(p);
};

const seguir = (p, actual, borrador) => {
  Object.assign(p, { actual, borrador, error: null });
  pintar(p);
};

export const elegir = (p, regla) => seguir(p, regla, regla ? borradorDe(regla) : { ...REGLA_NUEVA });

export const cargar = async (p) => {
  ({ criteria: p.catalogo, rules: p.reglas } = await p.api(RUTA));
};

const alCargar = (p, sinGuardar) => {
  const otraVez = p.reglas.find((regla) => regla.id === p.actual?.id) ?? null;
  if (sinGuardar && (otraVez || !p.actual)) return seguir(p, otraVez, sinGuardar);
  return elegir(p, otraVez ?? p.reglas[0] ?? null);
};

export const mostrar = (p) => {
  const sinGuardar = hayCambios(p.actual, p.borrador) ? p.borrador : null;
  return cargar(p).then(() => alCargar(p, sinGuardar), (error) => {
    p.host.innerHTML = sinCargarHtml(error.message);
  });
};
