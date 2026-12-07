export const MAX_NOTA = 4000;
export const VISIBILIDADES = ['private', 'internal', 'public'];
// las del método que se escriben a mano, las de llamada y las de una crítica; las que deja SIA, no (SOLO_DE_SIA)
export const ETIQUETAS = ['SITUACION INICIAL', 'MAJOR INCIDENT', 'ANALISIS', 'DIAGNOSTICO', 'ACT', 'INF', 'CALLOK', 'CALLKO', 'SERVREST'];
// incidente mayor y servicio restablecido: solo en una crítica
export const DE_UNA_CRITICA = ['MAJOR INCIDENT', 'SERVREST'];
export const CRITICA = 'CRITICAL';
// Las que no se escriben a mano, ni con la etiqueta ni escrita delante: las deja SIA al hacer lo suyo (la recurrencia
// y los antecedentes, al buscar las relaciones; el escalado, al vincularla a uno o al crearlo; la resolución, al resolver)
const RELACIONES = 'la pestaña Relaciones: usa «Buscar relaciones»';
const ESCALAR = 'SIA al vincularla a un escalado (Actualizar escalado) o al crearlo en Escalar (Nuevo escalado)';
export const SOLO_DE_SIA = new Map([
  ['RECURRENCIA', ['recurrencia', RELACIONES]],
  ['ANTECEDENTES', ['antecedentes', RELACIONES]],
  ['ESCALADO', ['escalado', ESCALAR]],
  ['ACTUALIZAR ESCALADO', ['escalado', ESCALAR]],
  ['NUEVO ESCALADO', ['escalado', ESCALAR]],
  ['RESOLUCION', ['resolución', 'Resolver, al resolverla']],
]);
export const DELANTE = /^\s*\[\s*(RECURRENCIA|ANTECEDENTES|ESCALADO|ACTUALIZAR\s+ESCALADO|NUEVO\s+ESCALADO|RESOLUCI.?N)\s*\]/i;
// la nota con la que se empieza a trabajar: con ella, una Asignada pasa a En curso en Remedy
export const PARA_EMPEZAR = 'SITUACION INICIAL';
export const ASIGNADA = 'ASSIGNED';
export const SIN_NOTA = 'Escribe la nota.';
export const NOTA_LARGA = 'La nota necesita texto, hasta 4.000 caracteres.';
export const SIN_VISIBILIDAD = 'Una nota es privada, interna o pública.';
export const SIN_ETIQUETA = 'Esa etiqueta no existe.';
export const SOLO_EN_UNA_CRITICA = 'Las notas de incidente mayor y de servicio restablecido son solo de una incidencia crítica.';
