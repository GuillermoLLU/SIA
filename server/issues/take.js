// Coger una issue (la siguiente de la cola o quedársela), en Remedy: quien la
// coge pasa a ser su asignado y, si estaba Asignada, pasa a En curso. Si ya
// estaba En curso o Pendiente (se la quita a un compañero), sigue igual: solo
// cambia de manos. Dominio puro.
import { sameName } from './desk.js';

// → los campos de Remedy que cambian, o null si no cambia nada
export const takeValues = (issue, name) => {
  const values = {};
  if (!sameName(issue.assignee, name)) values.Assignee = name;
  if (issue.status === 'ASSIGNED') values.Status = 'In Progress';
  return Object.keys(values).length ? values : null;
};
