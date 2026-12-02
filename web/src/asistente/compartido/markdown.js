import { Marked } from 'marked';
import { esc } from '../../ui/html.js';
import { enlace, soloSuTexto } from './ayudantes-markdown.js';

export const MARKDOWN = new Marked({ breaks: true, renderer: { html: esc, link: enlace, image: soloSuTexto } });
