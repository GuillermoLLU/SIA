const GH = { id: 'copilot', label: 'GitHub Copilot' };
const DE_LA_CUENTA = [{ id: 'auto', name: 'Auto' }, { id: 'sol', name: 'GPT Sol', supportedReasoningEfforts: ['low', 'high'], defaultReasoningEffort: 'low' }];
const DE_LA_SESION = [...DE_LA_CUENTA.map((modelo) => ({ ...modelo, provider: GH })), { id: 'acme/llama', name: 'Llama de Acme', provider: { id: 'acme', label: 'Acme' } }];
export const CONTESTA = { connect: { protocolVersion: 3 }, 'auth.getStatus': { isAuthenticated: true }, 'session.model.list': { list: DE_LA_SESION }, 'models.list': { models: DE_LA_CUENTA } };
export const FALLA = new Error('no puede');
