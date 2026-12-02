export const conocimientoDe = async (pedir, token, id) => (await pedir('/users', { token })).body.users.find((persona) => persona.id === id).knowledge;
