import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SERVER_ROOT = path.resolve(__dirname, '..', '..');

const parsedPort = Number.parseInt(process.env.PORT ?? '5000', 10);

if (Number.isNaN(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
  throw new Error('Invalid PORT environment variable. Must be between 1 and 65535.');
}

const rawDbPath = process.env.SQLITE_DB_PATH ?? './data/novamart.db';
const resolvedDbPath =
  rawDbPath === ':memory:' ? ':memory:' : path.resolve(SERVER_ROOT, rawDbPath);

const rawOrigins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  port: parsedPort,
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientOrigins: rawOrigins.length > 0 ? rawOrigins : ['http://localhost:5173'],
  sqliteDbPath: resolvedDbPath,
} as const;
