export const NOTAS = [
  { key: 'initial', label: 'Situación inicial', tag: /^SITUACI.?N INICIAL$/ },
  { key: 'recurrence', label: 'Recurrencia', tag: /^RECURRENCIA$/ },
  { key: 'background', label: 'Antecedentes', tag: /^ANTECEDENTES$/ },
  { key: 'analysis', label: 'Análisis', tag: /^AN.?LISIS$/ },
  { key: 'diagnosis', label: 'Diagnóstico', tag: /^DIAGN.?STICO$/ },
  { key: 'resolution', label: 'Resolución', tag: /^RESOLUCI.?N$/ },
  { key: 'major', label: '¿Es mayor incidente?', tag: /^MAJOR INCIDENT$/ },
  { key: 'restored', label: 'Servicio restablecido', tag: /^SERVREST$/ },
];

export const NOTA_POR_CLAVE = new Map(NOTAS.map((nota) => [nota.key, nota]));

export const ETIQUETA = /^\s*\[([^\]]+)\]\s*/;

export const MINUTO_DE_MADRID = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
