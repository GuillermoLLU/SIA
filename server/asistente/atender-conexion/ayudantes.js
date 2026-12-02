export const leer = (trozo) => {
  try {
    return Object(JSON.parse(trozo.toString()));
  } catch {
    return {};
  }
};

export const destinoDe = ({ delSocket, delChat }, { abierto }, type) => {
  if (delSocket.has(type)) return 'socket';
  return abierto && delChat.has(type) ? 'chat' : null;
};
