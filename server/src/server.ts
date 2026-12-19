import { app } from './app.js';
import { closeDatabase } from './config/database.js';
import { env } from './config/env.js';
import { runMigrations } from './db/migrate.js';

runMigrations();

const server = app.listen(env.port, () => {
  console.log(`NOVA MART API listening on http://localhost:${env.port} (${env.nodeEnv})`);
});

function shutdown(): void {
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
