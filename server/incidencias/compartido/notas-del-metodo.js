import { claveDe } from './ayudantes-notas.js';
import { ETIQUETA, NOTA_POR_CLAVE } from './constantes-notas.js';

export const notasDelMetodo = (critica, mas = []) => ['initial', ...(critica ? ['major'] : []), 'recurrence', 'background', 'analysis', ...mas].map((clave) => NOTA_POR_CLAVE.get(clave));

export const ultimaDeCada = (worklog) => Object.fromEntries((worklog ?? [])
  .map((nota) => [claveDe(nota.text), nota])
  .filter(([clave]) => clave)
  .map(([clave, nota]) => [clave, { ...nota, text: nota.text.replace(ETIQUETA, '').trimEnd() }]));
