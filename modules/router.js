import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getAll, getById, create } from './storage.js';

function sendJSON(res, status, data, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(data));
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
  }
  return body;
}

export async function handleRequest(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = url.pathname;
  const method = req.method;

  // Статические файлы
  if (pathname === '/' && method === 'GET') {
    const html = await readFile(path.join('public', 'index.html'));
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html);
  }

  if (pathname === '/style.css' && method === 'GET') {
    const css = await readFile(path.join('public', 'style.css'));
    res.writeHead(200, { 'Content-Type': 'text/css' });
    return res.end(css);
  }

  if (pathname === '/app.js' && method === 'GET') {
    const js = await readFile(path.join('public', 'app.js'));
    res.writeHead(200, { 'Content-Type': 'application/javascript' });
    return res.end(js);
  }

  // GET и POST /api/workouts
  if (pathname === '/api/workouts') {
    if (method === 'GET') {
      const type = url.searchParams.get('type');
      const workouts = await getAll(type);
      return sendJSON(res, 200, workouts);
    }

    if (method === 'POST') {
      const raw = await readBody(req);
      let body;
      try {
        body = JSON.parse(raw);
      } catch {
        return sendJSON(res, 400, { error: 'Invalid JSON' });
      }

      if (!body.type || typeof body.type !== 'string') {
        return sendJSON(res, 400, { error: 'Field "type" is required' });
      }
      if (!body.date || isNaN(Date.parse(body.date))) {
        return sendJSON(res, 400, { error: 'Valid "date" is required' });
      }
      if (typeof body.durationMin !== 'number' || body.durationMin <= 0) {
        return sendJSON(res, 400, { error: '"durationMin" must be a positive number' });
      }
      if (typeof body.calories !== 'number' || body.calories < 0) {
        return sendJSON(res, 400, { error: '"calories" must be 0 or more' });
      }

      const created = await create(body);
      return sendJSON(res, 201, created);
    }

    return sendJSON(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET, POST' });
  }

  // GET /api/workouts/:id
  if (pathname.startsWith('/api/workouts/')) {
    if (method !== 'GET') {
      return sendJSON(res, 405, { error: 'Method Not Allowed' }, { Allow: 'GET' });
    }

    const id = pathname.split('/')[3];
    const workout = await getById(id);
    if (!workout) {
      return sendJSON(res, 404, { error: `Workout with id ${id} not found` });
    }
    return sendJSON(res, 200, workout);
  }

  // 404 для остальных путей
  if (pathname.startsWith('/api')) {
    return sendJSON(res, 404, { error: 'Route not found' });
  }

  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<h1>404 Not Found</h1><a href="/">Go home</a>');
}