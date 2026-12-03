// Datos de prueba de Escalar, hasta tener la búsqueda en Jira y los eventos de SIA (#24): tickets ya
// abiertos para vincular. El catálogo de destinos está en escalate-catalog.js (#185).

// Escalados abiertos que ya esperan otras issues, con el centro y el módulo del problema: sobre
// ellos busca SIA al abrir Escalar (findEscalations, escalate.js), hasta tener la búsqueda en Jira.
// Con lo que enseña su detalle (escalate-form.js ticketDetailHtml): estado, prioridad del Jira,
// último movimiento, descripción, último comentario y las incidencias que esperan (issues: cuántas).
export const OPEN_TICKETS = [
  { ticket: 'SISUPAC-9211', dest: 'sisupac', title: 'Lentitud RFID en packing', issues: 5, since: '2026-10-27 09:12', center: '100497', module: 'RFID',
    state: 'En curso', priority: 'HIGH', moved: '2026-10-29 11:40',
    description: 'Desde el 27/10 los lectores RFID de packing tardan más de 30 s en validar las lecturas contra SGA en varios centros. Las cajas se quedan paradas en la mesa; reiniciar el servicio RFID del puesto lo alivia unas horas.',
    comment: { by: 'Equipo SISUPAC', at: '2026-10-29 11:40', text: 'Identificado un bloqueo en la cola de validación tras el despliegue del 26/10. Preparando el parche; previsto para el 31/10.' },
    waiting: [{ id: 'INC000027791205', center: '100497' }, { id: 'INC000027795530', center: '100512' }, { id: 'INC000027796001', center: '100497' }, { id: 'INC000027797442', center: '100533' }, { id: 'INC000027798120', center: '100497' }] },
  { ticket: 'ITSMECOM-5804475', dest: 'returns', title: 'Error aleatorio en el proceso de returns', issues: 2, since: '2026-10-26 18:40', center: '100497', module: 'Returns',
    state: 'Abierto', priority: 'MEDIUM', moved: '2026-10-27 10:05',
    description: 'Algunas devoluciones se quedan en estado «En tránsito» aunque el bulto ya se ha recibido en el centro. Pasa de forma aleatoria, unas 3 o 4 veces al día.',
    comment: { by: 'N2 Soporte Returns', at: '2026-10-27 10:05', text: 'Pedimos los identificadores de dos devoluciones afectadas y la hora aproximada de recepción para revisar las trazas.' },
    waiting: [{ id: 'INC000027789913', center: '100497' }, { id: 'INC000027792840', center: '100497' }] },
  { ticket: 'INC000027778368', dest: 'maestros', title: 'Artículo sin maestro en el centro', issues: 1, since: '2026-10-28 08:05', center: '100537', module: 'Maestros',
    state: 'Abierto', priority: 'MEDIUM', moved: '2026-10-28 08:05',
    description: 'El artículo 0657/012 no tiene maestro dado de alta en el centro 100537 y no se puede ubicar.',
    comment: null,
    waiting: [{ id: 'INC000027778301', center: '100537' }] },
];
