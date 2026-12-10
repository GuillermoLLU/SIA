export const modeloQueApunta = ({ fallaLaPrimera = false } = {}) => {
  const pedidos = [];
  const cargas = [];
  const modelo = async (...pedido) => {
    pedidos.push(pedido);
    return { data: new Float32Array([0.5, -1]) };
  };
  const cargar = async () => {
    cargas.push('carga');
    if (fallaLaPrimera && cargas.length === 1) throw new Error('sin red');
    return modelo;
  };
  return { cargar, pedidos, cargas };
};
