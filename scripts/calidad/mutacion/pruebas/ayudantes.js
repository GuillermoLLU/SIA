export const strykerQueDevuelve = (resultados) => {
  const creados = [];
  class Stryker {
    constructor(opciones) { creados.push(opciones); }

    async runMutationTest() { return resultados; }
  }
  return { Stryker, creados };
};

export const strykerQueFalla = (mensaje) => class {
  async runMutationTest() { throw new Error(mensaje); }
};
