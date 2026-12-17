import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const logDir = path.join('logs');
const logFile = path.join(logDir, 'requests.log');

export async function logRequest(method, url, status, time) {
  const line = `[${new Date().toISOString()}] ${method} ${url} ${status} ${time}ms`;
  console.log(line);

  try {
    await mkdir(logDir, { recursive: true });
    await appendFile(logFile, line + '\n');
  } catch (err) {
    console.error('Log error:', err.message);
  }
}