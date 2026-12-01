// Piezas comunes de la web (sin DOM): escapar texto para HTML, normalizar
// para buscar y los iconos que comparten varias vistas.

// Texto seguro dentro de HTML, también en atributos entre comillas dobles.
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Para buscar: sin acentos y en minúsculas («Logística» → «logistica»).
export const fold = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// La inicial de un texto en mayúscula, para donde no hay imagen; sin texto, «?».
export const firstLetter = (s) => [...new Intl.Segmenter().segment(String(s ?? '').trim())][0]?.segment.toUpperCase() || '?';

// Un icono de trazo (los de la barra, los selectores, las vistas): solo sus trazos.
// hidden: un icono que acompaña a un texto (los lectores de pantalla lo saltan)
export const svg = (paths, { width = 1.8, size = null, hidden = false } = {}) =>
  `<svg viewBox="0 0 24 24"${size ? ` width="${size}" height="${size}"` : ''} fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${hidden ? ' aria-hidden="true"' : ''}>${paths}</svg>`;

export const TRASH_ICON = svg('<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/>');
