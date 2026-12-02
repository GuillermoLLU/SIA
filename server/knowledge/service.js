export const createKnowledge = ({ platform }) => {
  return {
    // lo asignado a quien llama (filas de platform_my_knowledge)
    mine: (jwt) => platform.rpc(jwt, 'platform_my_knowledge'),
  };
};
