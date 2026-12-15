import { origenDe } from '../compartido/ayudantes-origen.js';
import { claveDe } from '../compartido/ayudantes-notas.js';
import { ultimaDeCada } from '../compartido/notas-del-metodo.js';
import { CORTE, MAX_NOTA, SIN_ANTECEDENTES } from './constantes.js';

export const notaDeRecurrencia = (padre) => `Recurrente con ${padre.id} (${padre.text}), que ${padre.jira ? `está escalada en ${padre.jira}` : 'no está escalada'}.`;

export const antecedentesDe = (padre, notasDeLaPadre) => notasDeLaPadre.filter((nota) => claveDe(`[${nota.tag}]`) === 'background').at(-1)?.body
  ?? ultimaDeCada(padre.worklog).background?.text
  ?? SIN_ANTECEDENTES;

export const recortada = (texto) => (texto.length > MAX_NOTA ? `${texto.slice(0, MAX_NOTA - CORTE.length)}${CORTE}` : texto);

export const origenesDe = (foto, ids) => Object.fromEntries(ids.map((id) => [id, origenDe(foto.buscar(id))]));
