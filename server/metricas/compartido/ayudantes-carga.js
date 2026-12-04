export const ocupada = (mensaje) => Object.assign(new Error(mensaje), { status: 409 });
