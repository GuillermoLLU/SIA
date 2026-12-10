import { esc } from '../../ui/html.js';
import { ETIQUETA, PREGUNTA_DEL_GRUPO, RESUELTA, RESUELTA_EN_SIA } from './constantes.js';

// Para resolver faltan notas del método
export const estaBloqueado = (comprobado) => comprobado.missing.length > 0;

// Lo escrito en una pregunta, para el mensaje al centro: sin las fichas de imagen (van en el adjunto) ni espacios al
// final de cada línea
export const respuestaDe = (texto) => texto.replaceAll(ETIQUETA, '').replaceAll(/[ \t]+$/gm, '').trim();

// El mensaje al centro, como se ve en el informe: sin espacios a los lados de cada línea ni más de una línea en blanco
// seguida
export const mensajeDelInforme = (texto) => texto.replaceAll(/^[ \t]+|[ \t]+$/gm, '').replaceAll(/\n{3,}/g, '\n\n').trim();

// Lo que se dice al acabar: el aviso del bridge, si lo hay, o si se ha resuelto también en Remedy
export const avisoDeResuelta = (hecho) => hecho.warning ?? (hecho.resolved ? RESUELTA : RESUELTA_EN_SIA);

// La pregunta de seguir con el grupo: cuántas más dependen del mismo escalado, ya resuelto, y cuáles, en el orden en que
// se resolverán (el de la regla básica), la primera, la siguiente
export const preguntaDelGrupo = ({ key, issues }) => ({
  ...PREGUNTA_DEL_GRUPO,
  bodyHTML: `<p class="iss-dlg-p">${issues.length === 1 ? 'Hay 1 incidencia más que depende' : `Hay ${issues.length} incidencias más que dependen`} del mismo escalado, <b>${esc(key)}</b>, ya resuelto.</p>
  <ol class="rv-grupo">${issues.map(({ id, text }) => `<li><span class="rv-grupo-id">${esc(id)}</span> ${esc(text)}</li>`).join('')}</ol>`,
});
