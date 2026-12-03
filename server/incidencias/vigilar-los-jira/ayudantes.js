import { jiraKey } from '../../shared/jira.js';

export const clavesPendientes = (issues) => [...new Set(issues.filter((issue) => issue.status === 'PENDING').map((issue) => jiraKey(issue.vendorTicket)?.key).filter(Boolean))];
