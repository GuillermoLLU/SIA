import { lasAntiguas, lasDe, lasDeSga, lasDeSisu, lasPriorizadas, lasRecientes, porCriticidad, porMesDeAlta } from './ayudantes-criterios.js';
import { dentroDeSla, fueraDeSla, porVencimiento } from './ayudantes-sla.js';

export const CRITERIOS = [
  { id: 'recent', label: 'Mes en curso o anterior, antes que lo atrasado', cmp: lasRecientes },
  { id: 'prio', label: 'Priorizadas por negocio', cmp: lasPriorizadas },
  { id: 'month', label: 'Mes de alta: en curso, anterior, más atrás', cmp: porMesDeAlta },
  { id: 'severity', label: 'Criticidad, de mayor a menor', cmp: porCriticidad },
  { id: 'critical', label: 'Críticas primero', cmp: lasDe('CRITICAL') },
  { id: 'high', label: 'Altas primero', cmp: lasDe('HIGH') },
  { id: 'medium', label: 'Medias primero', cmp: lasDe('MEDIUM') },
  { id: 'low', label: 'Bajas primero', cmp: lasDe('LOW') },
  { id: 'age', label: 'Más antiguas primero', cmp: lasAntiguas },
  { id: 'sisu', label: 'SISU primero', cmp: lasDeSisu },
  { id: 'sga', label: 'SGA primero', cmp: lasDeSga },
];

export const CRITERIO_POR_ID = new Map(CRITERIOS.map((criterio) => [criterio.id, criterio]));

export const REGLA_BASICA = { id: 'basic', label: 'Regla básica', criteria: ['recent', 'prio', 'month', 'severity', 'age'], builtin: true };

export const REPARTOS = new Map([
  ['incoming', { entra: dentroDeSla, orden: [lasPriorizadas, porVencimiento] }],
  ['backlog-age', { entra: fueraDeSla, orden: [lasPriorizadas, lasAntiguas] }],
  ['backlog-severity', { entra: fueraDeSla, orden: [lasPriorizadas, porCriticidad, lasAntiguas] }],
]);
