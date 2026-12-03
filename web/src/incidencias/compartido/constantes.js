export const QUIEN_LA_VE = {
  private: { nombre: 'Privada', para: 'Solo tú' },
  internal: { nombre: 'Interna', para: 'El equipo' },
  public: { nombre: 'Pública', para: 'También el centro' },
};
export const ETIQUETAS_DEL_METODO = [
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
const TELEFONO = String.raw`\+?\d[\d\s().-]{3,}\d(?:\s?x\s?\d+)?`;
export const TELEFONO_DELANTE = new RegExp(`^\\s*(${TELEFONO})(?=\\s|$)`);
export const LLAMADAS = { CALLOK: true, CALLKO: false };
