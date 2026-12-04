import { isCertError } from '../../shared/certs.js';
import { CUENTA, SIN_USUARIO } from './constantes-snowflake.js';
import { SESION } from './constantes-consulta.js';
import { cerrar, ejecutar, explicar, falla, fueraDeLaVpn, sinConector, vaciosANada } from './ayudantes-snowflake.js';

export const crearSnowflake = ({ cargarConector, configuracion, ayudaDeCertificados, releerCertificados, enLaVpn, registrar }) => {
  const conectar = async () => {
    const { user, role, warehouse } = configuracion();
    if (!user) throw falla(SIN_USUARIO, 400);
    if (!(await enLaVpn())) throw fueraDeLaVpn();
    const sdk = await cargarConector().catch((error) => { throw sinConector(error); });
    sdk.configure({ logLevel: 'ERROR' });
    return sdk.createConnection({ account: CUENTA, username: user, role, warehouse, authenticator: 'EXTERNALBROWSER', clientStoreTemporaryCredential: true, representNullAsStringNull: false });
  };

  const explicarFallo = async (error) => {
    if (!error.status && isCertError(error)) await releerCertificados().catch((otro) => registrar(`[sia] no se han releído los certificados: ${otro.message}`));
    return error.status ? error : explicar(error, ayudaDeCertificados);
  };

  async function* filas(sql, binds, { alConectar, alSaberCuantas }) {
    const conexion = await conectar();
    alConectar();
    try {
      await conexion.connectAsync();
      for (const sentencia of SESION) await ejecutar(conexion, sentencia);
      const consulta = conexion.execute({ sqlText: sql, binds, streamResult: true, fetchAsString: ['Date', 'Number'], complete: (error, hecha) => { if (!error) alSaberCuantas(hecha.getNumRows()); } });
      for await (const fila of consulta.streamRows()) yield vaciosANada(fila);
    } catch (error) {
      throw await explicarFallo(error);
    } finally {
      await cerrar(conexion);
    }
  }

  return { filas };
};
