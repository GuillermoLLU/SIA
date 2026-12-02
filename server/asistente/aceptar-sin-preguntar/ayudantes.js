import { motivoDe } from '../compartido/motivo.js';

export const darPermiso = async (chat, requestId) => {
  try {
    await chat.pedir('session.permissions.handlePendingPermissionRequest', { sessionId: chat.sessionId, requestId, result: { kind: 'approve-once' } });
  } catch (error) {
    console.warn(`[sia] Copilot no ha tomado un permiso: ${motivoDe(error)}`);
  }
};
