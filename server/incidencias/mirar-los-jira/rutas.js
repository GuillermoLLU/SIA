import { json } from '../../shared/http.js';

export const rutaMirarLosJira = (mirar) => async (req, res) => json(res, 200, { checkedAt: (await mirar()).mirado });
