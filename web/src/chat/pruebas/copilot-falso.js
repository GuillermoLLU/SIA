import { createFrameReader } from '../../../../server/chats/copilot.js';
import { atender } from './ayudantes-copilot.js';

const leer = createFrameReader();
process.stdin.on('data', (trozo) => leer(trozo).forEach(atender));
process.stdin.on('end', () => process.exit());
