export const REGLA_NUEVA = { id: null, name: '', criteria: [] };
export const DE_CODIGO = 'basic';
export const RUTA = '/backlog/rules';
export const SIN_NOMBRE = 'Nueva regla';
export const CREADA = 'Regla creada';
export const GUARDADA = 'Regla guardada';
export const BORRADA = 'Regla borrada';
export const AL_DEJARLA = ['Cambios sin guardar', '<p class="dlg-lead">Si cambias de regla se pierden los cambios de esta.</p>', 'Descartar cambios'];
export const AL_BORRARLA = '<p class="dlg-lead">Quien la tenga pasará a la regla básica.</p>';
export const BORRAR = 'Borrar';
const SIN_COGER = 'Asignadas, sin responsable en Remedy y sin coger en SIA';
export const REPARTOS = {
  incoming: { entran: `${SIN_COGER}, dentro de SLA: abiertas hace menos de 10 h las críticas, 36 h las altas y 85 h el resto.`, orden: ['Priorizadas por negocio', 'Más cerca de vencer su plazo'] },
  'backlog-age': { entran: `${SIN_COGER}, fuera de SLA.`, orden: ['Priorizadas por negocio', 'Más antiguas primero'] },
  'backlog-severity': { entran: `${SIN_COGER}, fuera de SLA.`, orden: ['Priorizadas por negocio', 'Criticidad, de mayor a menor', 'Más antiguas primero'] },
};
