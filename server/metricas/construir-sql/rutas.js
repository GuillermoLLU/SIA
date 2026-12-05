import { failed, json } from '../../shared/http.js';
import { sqlDelPeriodo } from './consulta.js';

export const rutaConstruirSql = (req, res, partes, quien, consulta) => {
  try {
    return json(res, 200, { sql: sqlDelPeriodo({ from: consulta.get('from') ?? '', to: consulta.get('to') ?? '' }) });
  } catch (error) {
    return failed(json, res, error);
  }
};
