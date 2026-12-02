const servidorDe = ([nombre, { command, args, env }]) => [nombre, { type: 'local', command, args, env, tools: ['*'] }];

export const datosDeLaSesion = ({ sessionId, cwd, mcp }) => ({
  sessionId,
  clientName: 'sia',
  workingDirectory: cwd,
  streaming: true,
  includeSubAgentStreamingEvents: false,
  requestPermission: true,
  requestUserInput: true,
  requestExitPlanMode: true,
  envValueMode: 'direct',
  ...(mcp && { mcpServers: Object.fromEntries(Object.entries(mcp).map(servidorDe)) }),
});

export const datosDelModelo = ({ sessionId, modelo }) => ({ sessionId, modelId: modelo.id, ...(modelo.provider && { providerId: modelo.provider.id }) });
