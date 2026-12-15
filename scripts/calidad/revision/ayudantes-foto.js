import fs from 'node:fs';
import path from 'node:path';
import { FOTOS, ISSUES_DE_REVISION, NOTAS_DEL_METODO, PRODUCTO_DE_REVISION } from './constantes.js';

const dosCifras = (numero) => String(numero).padStart(2, '0');

export const minutoDe = (fecha) => `${fecha.getFullYear()}-${dosCifras(fecha.getMonth() + 1)}-${dosCifras(fecha.getDate())} ${dosCifras(fecha.getHours())}:${dosCifras(fecha.getMinutes())}`;

export const haceDias = (ahora, dias, minutos = 60) => minutoDe(new Date(ahora.getTime() - dias * 86_400_000 - minutos * 60_000));

export const issueDeRevision = ({ dias, metodo, vendorTicket = '', reason = '', service = 'USER_SERVICE_RESTORATION', ...datos }, ahora) => ({
  ...datos,
  reason,
  assignee: '',
  group: 'AYS SOPORTE',
  reported: haceDias(ahora, dias),
  modified: haceDias(ahora, dias),
  resolved: datos.status === 'RESOLVED' ? haceDias(ahora, 0, 10) : '',
  category: 'ECOM › EWMS › BUG DEL SISTEMA',
  incidentType: 'BUG DEL SISTEMA',
  service,
  product: PRODUCTO_DE_REVISION,
  resolution: '',
  vendorTicket,
  related: '',
  link: '',
  changes: [],
  worklog: metodo ? NOTAS_DEL_METODO.map((text, k) => ({ at: haceDias(ahora, dias, 50 - k), who: 'ELENA', text })) : [],
});

export const ponerFotoDeRevision = (casa, ahora) => {
  const carpeta = path.join(casa, FOTOS);
  fs.mkdirSync(carpeta, { recursive: true });
  fs.writeFileSync(path.join(carpeta, 'foto.json'), JSON.stringify({ taken: ahora.toISOString(), issues: ISSUES_DE_REVISION.map((datos) => issueDeRevision(datos, ahora)) }));
  fs.writeFileSync(path.join(carpeta, 'jira-prueba.json'), JSON.stringify({ 'SISUPAC-9211': { state: 'resolved', at: haceDias(ahora, 0, 30) } }));
};
