export const env = {};

export const pipeline = async () => async (texto) => ({ data: new Float32Array([texto.length]) });
