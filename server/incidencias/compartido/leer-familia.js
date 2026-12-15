import { familiaDe } from './familia.js';

export const leerFamilia = async (platform, accessToken, id, issues) => {
  const [enlaces, antecedentes] = await Promise.all([platform.rpc(accessToken, 'platform_issue_links'), platform.rpc(accessToken, 'platform_issue_backgrounds')]);
  return familiaDe(id, issues, enlaces, antecedentes);
};
