import { createServer } from 'node:http';
import { health, submissions } from './index.js';
const server = createServer((req,res) => {
  const pathname = new URL(req.url,'http://localhost').pathname;
  if (pathname === '/api/health') return health(req,res);
  if (pathname === '/api/submissions') return submissions(req,res);
  res.statusCode=404; res.end('Not found');
});
server.listen(4000,'127.0.0.1',()=>console.log('Backend running: http://127.0.0.1:4000/api/health'));
