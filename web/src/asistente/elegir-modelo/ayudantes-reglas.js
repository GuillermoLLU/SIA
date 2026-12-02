import { DE_SERIE, EL_DE_SERIE, ESFUERZOS } from './constantes.js';

const modeloDe = ({ model, models }) => models.find(({ id }) => id === model);

const esfuerzoDe = (id) => ESFUERZOS.get(id) ?? { etiqueta: id, pista: '' };

const nombreDelModelo = (meta) => modeloDe(meta)?.label ?? '';

export const modeloALaVista = (meta) => {
  const nombre = nombreDelModelo(meta);
  return meta.modelVia && ![nombre, meta.model].includes(meta.modelVia) ? `${nombre} · ${meta.modelVia}` : nombre;
};

export const esfuerzoALaVista = ({ effort }) => (effort ? esfuerzoDe(effort).etiqueta : DE_SERIE);

export const esfuerzosDe = (meta) => {
  const { efforts = [], defaultEffort } = modeloDe(meta) ?? {};
  return efforts.map((id) => ({ id, ...esfuerzoDe(id), ...(id === defaultEffort && { pista: EL_DE_SERIE }) }));
};

const proveedorDe = ({ provider }) => provider?.id ?? '';

const gruposDe = ({ models }) => {
  const grupos = Map.groupBy(models, proveedorDe);
  return [...grupos.values()].map((modelos) => ({ etiqueta: grupos.size > 1 ? modelos[0].provider?.label ?? '' : '', modelos }));
};

const opcionesDelModelo = (meta) => gruposDe(meta).map(({ etiqueta, modelos }) => ({
  etiqueta,
  opciones: modelos.map(({ id, label, hint }) => ({ etiqueta: label, pista: hint, elegida: id === meta.model, orden: `/model ${id}` })),
}));

const opcionesDelEsfuerzo = (meta) => [{ etiqueta: '', opciones: esfuerzosDe(meta).map(({ id, etiqueta, pista }) => ({ etiqueta, pista, elegida: id === meta.effort, orden: `/effort ${id}` })) }];

export const apartadosDe = (que, meta) => (que === 'model' ? opcionesDelModelo : opcionesDelEsfuerzo)(meta);

export const loQueVa = (que, meta) => (que === 'model' ? nombreDelModelo(meta) : meta.effort ?? DE_SERIE.toLowerCase());
