// los pasos del método de la pestaña Relaciones, con la etiqueta de su nota
export const RECURRENCIA = 'RECURRENCIA';
export const ANTECEDENTES = 'ANTECEDENTES';
// los periodos en que se buscan antecedentes, en días; el último, el máximo y el de por defecto
export const PERIODOS = [7, 30, 90];
// de mayor a menor prioridad: de ella sale la padre de un grupo nuevo; la que no se conoce, la última
export const RANGO = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
export const SIN_RANGO = 4;
export const MAX_PALABRAS = 100;
// incidencias que se relacionan de una vez
export const MAX_RELACIONAR = 20;
export const SIN_REMEDY = 'Las relaciones van en Remedy: configúralo en ⚙️ Configuración → Conexiones → Remedy.';
export const PRIMERO_LA_RECURRENCIA = 'Primero, la recurrencia: relaciónala o marca «Sin recurrencia».';
export const ELIGE = `Elige entre 1 y ${MAX_RELACIONAR} incidencias para relacionar.`;
export const CONSIGO_MISMA = 'Una incidencia no se relaciona consigo misma.';
