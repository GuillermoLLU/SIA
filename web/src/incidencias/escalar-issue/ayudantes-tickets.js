import { destinoDe } from './ayudantes-destinos.js';
import { nivelDelTicket } from '../compartido/ayudantes-destinos.js';
import { JIRA, PREFIJO, REMEDY, SEPARADORES } from './constantes.js';

const esClave = (trozo) => JIRA.test(trozo) || REMEDY.test(trozo);

export const ticketsDe = (texto) => {
  const trozos = texto.toUpperCase().replaceAll(PREFIJO, ' ').split(SEPARADORES).filter(Boolean);
  return { tickets: trozos.filter(esClave), malos: trozos.filter((trozo) => !esClave(trozo)) };
};

export const ticketDe = (texto) => {
  const limpio = (texto ?? '').trim();
  if (!limpio) return { state: 'empty' };
  const { tickets, malos } = ticketsDe(limpio);
  if (malos.length || !tickets.length) return { state: 'bad', bad: malos.join(' ') || limpio };
  if (tickets.length > 1) return { state: 'many', tickets };
  return { state: 'ok', value: tickets[0], changed: tickets[0] !== limpio };
};

export const enlazado = (valores) => ((valores.linked === 'other' ? valores.linkedOther : valores.linked) ?? '').trim();

const moduloDe = (issue) => (issue.category ?? '').split('›').pop().trim();

export const buscarEscalados = (issue, abiertos) => abiertos
  .filter((abierto) => (issue.sisu ? abierto.module === moduloDe(issue) : abierto.center === issue.center))
  .map((abierto) => ({ ...abierto, why: [issue.sisu ? 'Mismo módulo' : 'Mismo centro', 'Resumen parecido'] }));

export const aQuien = (valores, destinos) => (valores.mode === 'link' ? ticketDe(enlazado(valores)).value : destinoDe(valores, destinos)?.name ?? valores.destOther.trim());

// El nivel de lo confirmado: el del destino o, al unir, el del escalado elegido (a un N3, el bridge la marca: ITD y bug)
export const nivelDe = (valores, destinos) => (valores.mode === 'link' ? nivelDelTicket(ticketDe(enlazado(valores)).value, destinos) : destinoDe(valores, destinos)?.level || '');

export const ticketDelFinal = (valores, destinos) => {
  if (valores.mode === 'link') return { ticket: ticketDe(enlazado(valores)).value, sample: false };
  const destino = destinoDe(valores, destinos);
  if (destino?.opens === 'jira') return { ticket: `${destino.project}-0000`, sample: true };
  return destino?.opens === 'remedy' ? { ticket: 'INC000000000000', sample: true } : null;
};
