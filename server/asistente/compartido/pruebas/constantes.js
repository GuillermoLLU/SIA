export const DICHO = 'To authenticate, visit https://github.com/login/device and enter code AB12-CD34\nWaiting for authorization...\n';
export const SIN_ENTRADA = { running: false, ok: false, error: null, url: null, code: null };
export const EN_MARCHA = { running: true, ok: false, error: null, url: 'https://github.com/login/device', code: 'AB12-CD34' };
export const CUENTA = 'copilot-cuenta.json';
export const AUTORIZADO = 'copilot-autorizado';
export const SONDEO_MS = 50;
export const QUIEN_USA_COPILOT = { id: '99999999-9999-4999-8999-999999999999', email: 'copilot@sia.test', name: 'Cora', role: 'user', views: ['chat'] };
export const CUPOS = { quotaSnapshots: { chat: { isUnlimitedEntitlement: false, entitlementRequests: 200, usedRequests: 30, remainingPercentage: 85 } } };
