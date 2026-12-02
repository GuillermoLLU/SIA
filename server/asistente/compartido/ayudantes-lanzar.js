export const cerrarGrupo = (pid) => {
  try {
    if (pid) process.kill(-pid);
  } catch (error) {
    if (error.code !== 'ESRCH') throw error;
  }
};
