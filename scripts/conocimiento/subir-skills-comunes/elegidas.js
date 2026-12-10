export const elegidas = (pedidas, skills) => {
  const ajena = pedidas.find((id) => !skills.some((skill) => skill.id === id));
  if (ajena !== undefined) throw new Error(`no hay ninguna skill «${ajena}» en skills/common`);
  return pedidas.length ? skills.filter(({ id }) => pedidas.includes(id)) : skills;
};
