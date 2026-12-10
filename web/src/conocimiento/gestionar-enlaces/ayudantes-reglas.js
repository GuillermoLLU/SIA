import { esc } from '../../ui/html.js';
import { LADO_DE_LA_IMAGEN, SIN_CONOCIMIENTO } from './constantes.js';

export const nombreDelProyecto = (proyectos, id) => proyectos.find((proyecto) => proyecto.id === id)?.name ?? SIN_CONOCIMIENTO;

export const inicial = (titulo) => [...new Intl.Segmenter().segment(titulo.trim())][0].segment.toUpperCase();

export const miniMarkdown = (texto) => esc(texto ?? '')
  .replace(/^### (.*)/gm, '<h4>$1</h4>')
  .replace(/^## (.*)/gm, '<h3>$1</h3>')
  .replace(/^# (.*)/gm, '<h3>$1</h3>')
  .replace(/`([^`\n]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
  .replace(/^\s*[-*] (.*)/gm, '<li>$1</li>')
  .replace(/(<li>[\s\S]*?<\/li>)(?!\s<li>)/g, '<ul>$1</ul>')
  .replace(/\n{2,}/g, '</p><p>')
  .replace(/\n/g, '<br>');

export const cuerpoDelEnlace = ({ proyecto, titulo, url, imagen, notas }) => ({
  project_id: Number(proyecto), title: titulo.trim(), url: url.trim(), image: imagen ?? null, notes: notas.trim() || null,
});

export const encoger = (ancho, alto) => {
  const escala = Math.min(1, LADO_DE_LA_IMAGEN / Math.max(ancho, alto));
  return { ancho: Math.max(1, Math.round(ancho * escala)), alto: Math.max(1, Math.round(alto * escala)) };
};

export const kbDe = (dataUri) => Math.round((dataUri.length * 0.75) / 1024);
