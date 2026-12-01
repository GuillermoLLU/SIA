export const avisoDeClaves = (problemas) => (problemas.length ? { warning: `Hecho, pero sin su clave de poder en la base: ${problemas[0]}` } : {});
