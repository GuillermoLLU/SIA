import { svg } from '../../ui/html.js';

const TRAZO = { width: 2, hidden: true };

export const ETIQUETA = svg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.2"/>', TRAZO);
export const ENVIAR = svg('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>', TRAZO);
export const QUITAR = svg('<path d="M6 6l12 12M18 6L6 18"/>', TRAZO);
