export const BARRA = '[data-note-form]';
export const MENUS = '[data-vis-menu], [data-tag-menu]';
export const BOTONES_DE_MENU = '[data-vis-pick], [data-tag-pick]';
export const DE_LOS_MENUS = '[data-vis-menu], [data-tag-menu], [data-vis-pick], [data-tag-pick]';
export const CRECE_HASTA_PX = 160;
export const VISIBILIDADES = ['private', 'internal', 'public'];
export const QUIEN_LA_VE = {
  private: { nombre: 'Privada', para: 'Solo tú' },
  internal: { nombre: 'Interna', para: 'El equipo' },
  public: { nombre: 'Pública', para: 'También el centro' },
};
export const ETIQUETAS = [
  { code: 'SITUACION INICIAL', label: 'Situación inicial' },
  { code: 'ANTECEDENTES', label: 'Antecedentes' },
  { code: 'ANALISIS', label: 'Análisis' },
  { code: 'DIAGNOSTICO', label: 'Diagnóstico' },
  { code: 'ACT', label: 'Actuación' },
  { code: 'INF', label: 'Información' },
  { code: 'ESCALADO', label: 'Escalado' },
  { code: 'SERVREST', label: 'Servicio restablecido' },
  { code: 'RESOLUCION', label: 'Resolución' },
];
export const FALTA_LA_NOTA = 'Falta: la nota.';
export const AVISO = 'Nota añadida.';
