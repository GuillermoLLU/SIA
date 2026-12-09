import { esc } from '../../ui/html.js';

export const cabecera = (sd, j) => (sd.ks.length > 1 ? `<i class="mt-sw mt-c${sd.ks[j]}"></i>${esc(sd.name(sd.ks[j]))} · ` : '');
