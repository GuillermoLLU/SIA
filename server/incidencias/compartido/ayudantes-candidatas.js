import { jiraKey } from '../../shared/jira.js';
import { hijasDe } from './ayudantes-familia.js';

export const delMismoModulo = (issue) => (otra) => Boolean(issue.module) && otra.module === issue.module && otra.id !== issue.id;

export const ficha = (issue, enlaces, cogidas) => ({
  id: issue.id,
  status: issue.status,
  center: issue.center,
  text: issue.text,
  notes: issue.notes,
  priority: issue.priority,
  reported: issue.reported,
  children: hijasDe(issue.id, enlaces).length,
  jira: jiraKey(issue.vendorTicket)?.key ?? null,
  holder: cogidas.find((cogida) => cogida.issue_id === issue.id)?.user_name ?? null,
});
