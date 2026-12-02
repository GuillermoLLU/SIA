export const destinoDelCorte = (pid, plataforma) => (plataforma === 'win32' ? pid : -pid);

export const entornoEn = (temporal, entorno) => ({ ...entorno, TMPDIR: temporal, TEMP: temporal, TMP: temporal });
