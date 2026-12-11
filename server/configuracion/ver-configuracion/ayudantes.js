import { cleanSandbox, SANDBOX } from '../../shared/personal-config.js';

// El sandbox, para la web: si está encendido y adónde van con él Remedy (con su usuario) y Jira; sin contraseñas
export const vistaDelSandbox = (sandbox) => ({ ...cleanSandbox(sandbox), remedy: { baseUrl: SANDBOX.remedy.baseUrl, user: SANDBOX.remedy.user }, jira: { baseUrl: SANDBOX.jira.baseUrl } });
