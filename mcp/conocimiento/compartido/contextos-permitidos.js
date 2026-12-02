export const crearContextosPermitidos = ({ base, proyectos }) => {
  let permitidos = null;
  return async () => {
    if (permitidos) return permitidos;
    const { data } = await base.from('contexts').select('id').in('project_id', proyectos).throwOnError();
    permitidos = new Set(data.map(({ id }) => id));
    return permitidos;
  };
};
