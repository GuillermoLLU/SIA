export const conEstado = (status, mensaje) => Object.assign(new Error(mensaje), { status });
