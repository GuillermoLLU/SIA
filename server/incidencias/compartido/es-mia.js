import { mismoNombre } from './ayudantes-nombre.js';

export const esMia = (issue, { id, name }, cogidas) => cogidas.some((cogida) => cogida.issue_id === issue.id && cogida.user_id === id) || mismoNombre(issue.assignee, name);
