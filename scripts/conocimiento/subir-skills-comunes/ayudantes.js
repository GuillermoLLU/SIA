export const exigir = async (consulta) => {
  const { error } = await consulta;
  if (error) throw new Error(error.message);
};
