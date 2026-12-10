export const ABIERTAS = {
  ahora: true, total: ['Antigüedad media', 'De la apertura a la última carga.', 'de la apertura a la última carga'], tiempo: 'Antigüedad', conTescR: true,
  notaSinJira: 'pendientes de proveedor ahora', sinEscaladas: 'sin escaladas activas', escaladas: 'activas, que han estado en Pendiente de un tercero',
  nombre: 'activas', Nombre: 'Activas', yActivo: ' y activo', comoSigue: 'aún activo', estado: 'activo', activo: ' activo', malasSon: 'Incidencias activas',
  grupos: [['Volumen', ['n', 'crit', 'slaKo']], ['Tiempos de escalado', ['the', 'tes', 'tsr', 'age', 'idm']]],
  cuenta: (t, i) => t.m.OPEN[i] && t.escd(i), filas: (t, A, sin) => t.m.today(false, sin), sinJira: (t, i) => t.m.OPEN[i] && t.m.DIMS.sit.get(i) === 3, mala: (m, i) => m.OPEN[i],
};
export const DEL_PERIODO = {
  ahora: false, total: ['Tiempo total medio', 'De la apertura a la resolución.', 'de la apertura a la resolución'], tiempo: 'Tiempo total', conTescR: false,
  notaSinJira: 'escaladas y resueltas', sinEscaladas: 'sin escaladas', escaladas: 'resueltas, que estuvieron en Pendiente de un tercero',
  nombre: 'resueltas', Nombre: 'Resueltas', yActivo: '', comoSigue: 'resuelto', estado: 'resuelto', activo: '', malasSon: 'Incidencias del periodo, abiertas o cerradas,',
  grupos: [['Volumen', ['n']], ['Cuánto tarda', ['avg', 'd1', 'd7', 'd15', 'mx']], ['En qué se va', ['tq', 'tc', 'tv']], ['Tiempos de escalado', ['the', 'tes', 'idm']]],
  cuenta: (t, i) => t.solved(i) && t.escd(i), filas: (t, A, sin) => (sin ? t.m.rows(sin) : A), sinJira: (t, i) => t.solved(i) && t.escd(i), mala: () => true,
};
