export const globs = (carpetas, patron) => carpetas.map((carpeta) => `${carpeta}/**/${patron}`);
