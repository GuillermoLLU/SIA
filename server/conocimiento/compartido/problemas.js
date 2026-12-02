export const problemasDe = async (pasos) => {
  const problemas = [];
  for (const paso of pasos) {
    try {
      await paso();
    } catch (error) {
      problemas.push(error.message);
    }
  }
  return problemas;
};
