import { mandar } from '../compartido/mandar.js';

export const metaDe = ({ meta: { model, effort, modelVia, models } }) => ({ type: 'meta', model, effort, modelVia, models });

export const salidasDe = (abiertos, abierto, registrar) => ({
  senal: abierto.corte.signal,
  mandar: (mensaje) => mandar(abierto.ws, mensaje),
  alCambiar: (cambio) => {
    Object.assign(abierto.meta, cambio);
    mandar(abierto.ws, metaDe(abierto));
    abiertos.contarLista();
  },
  alCerrar: () => {
    registrar(`[sia] chat cerrado (id ${abierto.id})`);
    abiertos.chats.delete(abierto.id);
    mandar(abierto.ws, { type: 'exit' });
    abierto.ws?.close();
    abiertos.contarLista();
  },
});
