import http from 'node:http';
import { logRequest } from './modules/logger.js';
import { handleRequest } from './modules/router.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const start = Date.now();

  res.on('finish', () => {
    const time = Date.now() - start;
    logRequest(req.method, req.url, res.statusCode, time);
  });

  try {
    await handleRequest(req, res);
  } catch (err) {
    console.error('Server error:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Internal Server Error' }));
  }
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});