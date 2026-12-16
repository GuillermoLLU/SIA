import { svg } from '../../ui/html.js';

export const VISTAS = [
  { id: 'chat', label: 'Chat', icon: svg('<path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-3.6-.8L3 21l1.9-5.4A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.38 8.38 0 0 1 21 11.5z"/>') },
  { id: 'issues', label: 'Incidencias', icon: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/>') },
  { id: 'backlog', label: 'Backlog', icon: svg('<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>') },
  { id: 'metrics', label: 'Métricas', icon: svg('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>') },
  { id: 'links', label: 'Enlaces rápidos', icon: svg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>') },
  { id: 'lab', label: 'Laboratorio', icon: svg('<path d="M10 2v6.5L4.8 17a3 3 0 0 0 2.6 4.5h9.2a3 3 0 0 0 2.6-4.5L14 8.5V2"/><path d="M8.5 2h7"/><path d="M7 15h10"/>') },
  { id: 'admin', label: 'Administración', icon: svg('<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/><path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01"/>') },
  { id: 'people', label: 'Equipo soporte · gestión', icon: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18.5 14.2a6.5 6.5 0 0 1 3 5.8"/>') },
];
export const ICONO_BASE = svg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', { width: 1.6 });
export const VISTAS_DE_ALTA = ['chat', 'links'];
export const FILTROS_FIJOS = ['custom', 'none', 'off'];
export const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
export const LARGO_CLAVE = 10;
export const ESPERA_DEL_VINCULO_MS = 300;
export const SIN_APELLIDO = 'Escribe nombre y primer apellido, como en Remedy, para vincular sus issues.';
export const BUSCANDO_EN_REMEDY = 'Buscando en Remedy…';
export const SIN_FOTO_DE_REMEDY = 'Sin foto de Remedy cargada: no se puede comprobar el vínculo.';
export const VARIOS_EN_REMEDY = 'Hay varias personas en Remedy con ese nombre: añade otro apellido.';
export const NADIE_EN_REMEDY = 'Sin issues en Remedy con ese nombre: no se vinculará ninguna.';
export const NO_SE_COMPROBO = 'No se ha podido comprobar el vínculo con Remedy: ';
