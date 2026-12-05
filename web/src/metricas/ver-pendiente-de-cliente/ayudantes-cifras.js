import { duracion, duracionConSigno, numero } from '../compartido/ayudantes-formato.js';
import { cifraOSinDato, conRebotes, enPendiente, hayNotas, media, sinReclamar } from './ayudantes-pendiente.js';
import { idmttrDe } from './ayudantes-resolucion.js';
import { NOTA_EN_PENDIENTE, NOTA_IDMTTR, NOTA_MTTR, NOTA_PENDIENTES, NOTA_REBOTES, NOTA_SIN_RECLAMAR } from './constantes.js';
import { eleccion } from './ayudantes-filtros.js';
import { mttrDe } from '../compartido/ayudantes-mttr.js';

const cuantas = (m, filas, cumple) => (hayNotas(m) ? filas.filter((i) => cumple(m, i)).length : null);

const cifrasDe = (m, todas, filas) => ({
  n: { n: filas.length, v: filas.length }, mttr: { n: filas.length, v: mttrDe(m, filas).mttr },
  pc: { n: filas.length, v: media(filas, (i) => enPendiente(m, i)) }, quiet: { n: filas.length, v: cuantas(m, filas, sinReclamar) },
  reb: { n: filas.length, v: cuantas(m, filas, conRebotes) }, idm: { n: filas.length, v: idmttrDe(m, todas, filas) },
});

export const cifras = (t, lados, todas) => {
  const porLado = lados.map((filas) => cifrasDe(t.m, todas, filas)), { kpis, kpiCo } = t.ch;
  const de = (k) => porLado.map((c) => c[k]), val = (c) => c.v, tip = true;
  return kpis(
    kpiCo('Pendientes de cliente', de('n'), cifraOSinDato(numero), { val, better: 'low', tip, note: NOTA_PENDIENTES }),
    kpiCo('MTTR', de('mttr'), cifraOSinDato(duracion), { val, better: 'low', tip, note: NOTA_MTTR }),
    kpiCo('Tiempo medio en pendiente de cliente', de('pc'), cifraOSinDato(duracion), { val, better: 'low', tip, note: NOTA_EN_PENDIENTE }),
    kpiCo('Sin reclamar más de 24 h', de('quiet'), cifraOSinDato(numero), { val, better: 'low', tip, pick: eleccion(t, 'quiet'), note: NOTA_SIN_RECLAMAR }),
    kpiCo('Rebotes', de('reb'), cifraOSinDato(numero), { val, better: 'low', tip, pick: eleccion(t, 'reb'), note: NOTA_REBOTES }),
    kpiCo('IDMTTR', de('idm'), cifraOSinDato(duracionConSigno), { val, tip, note: NOTA_IDMTTR }));
};
