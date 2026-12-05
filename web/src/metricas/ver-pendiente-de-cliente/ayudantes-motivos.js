import { esc } from '../../ui/html.js';
import { enPorcentaje, numero } from '../compartido/ayudantes-formato.js';
import { hayNotas, motivoDe } from './ayudantes-pendiente.js';
import { NADA_PENDIENTE, ORDEN_DE_MOTIVOS, SUB_MOTIVOS } from './constantes.js';

const filaDelMotivo = (t, filas, k) => {
  const n = filas.filter((i) => motivoDe(t.m, i) === k).length, parte = n / filas.length, filtro = `r:${k}`, elegido = t.ui.cliFilter === filtro, notas = hayNotas(t.m);
  return `<tr class="${notas ? 'mt-clk' : ''} ${elegido ? 'mt-sel' : ''}" ${notas ? `data-cli-f="${filtro}" data-tip="${esc(elegido ? 'Clic para quitar el filtro.' : 'Clic para ver solo estas en la sábana.')}"` : ''}><th>${esc(t.m.data.pendingReasons[k])}</th><td class="mt-num">${numero(n)}</td><td class="mt-num mt-mut">${enPorcentaje(parte)}</td><td class="mt-blist-bar"><i class="mt-c${t.m.CO()[0]}" style="width:${(parte * 100).toFixed(1)}%"></i></td></tr>`;
};

export const motivos = (t, filas) => t.ch.card('Motivo de pendiente', filas.length ? `<table class="mt-blist">${ORDEN_DE_MOTIVOS.map((k) => filaDelMotivo(t, filas, k)).join('')}</table>` : NADA_PENDIENTE, { span: 's12', sub: SUB_MOTIVOS });
