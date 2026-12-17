import { COGIDAS_DE_REVISION, JWT_MALO, MARTA, REGLA_DE_SERIE, TRASPASOS_DE_REVISION } from './constantes.js';
import { MANEJADORES } from './constantes-incidencias.js';

export const estadoDeIncidencias = (cuentas, ahora) => {
  const quienes = { elena: cuentas.find((cuenta) => cuenta.email === 'elena@sia.test').user, marta: MARTA };
  return {
    cuentas,
    reglas: [REGLA_DE_SERIE],
    cogidas: COGIDAS_DE_REVISION.map(([issue, quien]) => ({ issue_id: issue, user_id: quienes[quien].id, user_name: quienes[quien].name, claimed_at: ahora.toISOString() })),
    movimientos: TRASPASOS_DE_REVISION.map(([issue, de, a, motivo]) => ({ issue_id: issue, action: 'transferred', actor: quienes[de].id, from: quienes[de].id, to: quienes[a].id, reason: motivo, happened_at: ahora.toISOString() })),
    notas: [],
    enlaces: [],
    anuladas: [],
    antecedentes: [],
  };
};

const responder = (estado, yo, manejar, opciones) => (yo ? manejar(estado, yo, JSON.parse(opciones.body)) : JWT_MALO);

export const incidenciasFalsas = (base, estado, quienEs) => {
  for (const [funcion, manejar] of Object.entries(MANEJADORES)) {
    base.intercept({ path: `/rest/v1/rpc/${funcion}`, method: 'POST' }).reply((opciones) => responder(estado, quienEs(opciones), manejar, opciones)).persist();
  }
};
