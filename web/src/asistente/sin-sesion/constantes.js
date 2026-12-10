export const ENTRE_COMPROBACIONES_MS = 4000;
export const ICONOS = {
  needed: '<path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3"/><path d="M10 17l5-5-5-5"/><path d="M15 12H4"/>',
  logged: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/>',
  ready: '<path d="M20 6 9 17l-5-5"/>',
};
export const TITULOS = { needed: 'Copilot no tiene sesión iniciada', logged: 'Copilot no ha podido usar tu sesión', ready: 'Sesión de Copilot iniciada' };
export const PASADAS = { needed: 'Copilot no tenía sesión iniciada.', logged: 'Copilot no tenía sesión iniciada.', ready: 'Sesión de Copilot iniciada.' };
export const ENTRAR = { accion: 'entrar', texto: 'Iniciar sesión' };
export const ENTRAR_DE_NUEVO = { accion: 'entrar', texto: 'Iniciar sesión de nuevo' };
export const COMPROBAR = { accion: 'comprobar', texto: 'Ya la he iniciado' };
export const REENVIAR = { accion: 'reenviar', texto: 'Reenviar mensaje' };
export const FALTA = 'Inicia sesión con tu cuenta en Configuración → Proveedores IA para usar este chat.';
export const NO_HA_LLEGADO = ' Tu mensaje no le ha llegado a Copilot.';
export const NO_VALE = 'En este equipo hay una sesión iniciada, pero este chat no ha podido usarla: puede haber caducado, o haberse iniciado después de abrir el chat. Cierra el chat y abre otro; si sigue igual, vuelve a iniciar sesión.';
export const SIGUE = 'Ya puedes seguir. Tu último mensaje no le llegó a Copilot.';
export const ESCRIBE = 'Ya puedes escribir.';
