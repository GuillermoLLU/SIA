export const tarjetaDe = (cuenta) => {
  if (cuenta.loggedIn) return { texto: [cuenta.login || 'Sesión iniciada', cuenta.via && `por ${cuenta.via}`].filter(Boolean).join(' · '), clase: '', insignia: 'Conectado', deInsignia: 'ok', boton: 'Cambiar de cuenta' };
  if (cuenta.ok) return { texto: 'Copilot no tiene sesión: inicia sesión para abrir chats.', clase: '', insignia: 'Sin sesión', deInsignia: 'bad', boton: 'Iniciar sesión' };
  return { texto: cuenta.error, clase: 'bad', insignia: 'Sin comprobar', deInsignia: '', boton: 'Iniciar sesión' };
};

export const textoDelUso = ({ used, total, usedPercent, resetsAt }, ahora) => {
  const cuando = resetsAt > ahora ? ` · se renueva el ${new Date(resetsAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}` : '';
  return `${used} de ${total} peticiones (${usedPercent} %)${cuando}`;
};
