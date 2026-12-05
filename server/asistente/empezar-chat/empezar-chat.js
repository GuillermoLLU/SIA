export const crearEmpezarChat = ({ abrirChat, abrirChatDeIssue }) => async (conexion, mensaje) => {
  if (conexion.abierto || conexion.empezando) return;
  conexion.empezando = true;
  const abrir = (mensaje.issue ?? null) === null ? abrirChat : abrirChatDeIssue;
  try {
    if (!(await abrir(conexion, mensaje))) conexion.abierto = null;
  } finally {
    conexion.empezando = false;
  }
};
