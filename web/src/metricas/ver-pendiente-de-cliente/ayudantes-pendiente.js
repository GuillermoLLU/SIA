import { ESPERA_CLIENTE, REBOTES, SIN_DATO, SIN_RECLAMAR_MIN } from './constantes.js';

export const hayNotas = (m) => !!(m.C.pn && m.C.pm && m.C.nC);

export const estaEsperandoAlCliente = (m, i) => m.OPEN[i] && m.DIMS.sit.get(i) === ESPERA_CLIENTE;

export const enPendiente = (m, i) => (m.C.tPc?.[i] || 0) + Math.max(m.SNAP - (m.C.lm?.[i] >= 0 ? m.C.lm[i] : m.SNAP), 0);

export const sinReclamar = (m, i) => m.C.pn[i] < 0 || m.SNAP - m.C.pn[i] > SIN_RECLAMAR_MIN;

export const conRebotes = (m, i) => m.C.nC[i] >= REBOTES;

export const motivoDe = (m, i) => (hayNotas(m) ? m.C.pm[i] : 0);

export const media = (filas, valor) => (filas.length ? filas.reduce((s, i) => s + valor(i), 0) / filas.length : null);

export const cifraOSinDato = (formato) => (cifra) => (cifra.v == null ? SIN_DATO : formato(cifra.v));
