import { juntarNotas } from './notas-de-sia.js';

export const conNotasDeSia = async (platform, accessToken, issue) => ({ ...issue, worklog: juntarNotas(issue.worklog, await platform.rpc(accessToken, 'platform_issue_notes', { p_issue: issue.id })) });
