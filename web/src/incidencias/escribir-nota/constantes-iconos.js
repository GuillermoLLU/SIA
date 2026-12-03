import { svg } from '../../ui/html.js';

const TRAZO = { width: 2, hidden: true };

export const ICONO_DE = {
  private: svg('<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', TRAZO),
  internal: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>', TRAZO),
  public: svg('<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>', TRAZO),
};
export const DESPLEGAR = svg('<path d="M6 9l6 6 6-6"/>', TRAZO);
export const ETIQUETA = svg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.2"/>', TRAZO);
export const ENVIAR = svg('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>', TRAZO);
export const QUITAR = svg('<path d="M6 6l12 12M18 6L6 18"/>', TRAZO);
