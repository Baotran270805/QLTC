import { query } from './db.js';
import { makeHandlers } from './handlers.js';
export const { health, submissions } = makeHandlers(query);
