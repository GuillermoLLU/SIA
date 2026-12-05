import { json } from '../../shared/http.js';

export const rutaMirarLosJira = (mirar) => (req, res) => json(res, 200, { checkedAt: mirar().mirado });
