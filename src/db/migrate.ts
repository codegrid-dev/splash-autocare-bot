import fs from 'fs';
import path from 'path';
import { pool } from './client.js';
import { logger } from '../utils/logger.js';

async function migrate() {
  const migrationsDir = path.resolve(path.dirname(process.argv[1] || '.'), 'db', 'migrations');
  const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql')).sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    logger.info(`Running migration: ${file}`);
    await pool.query(sql);
    logger.info(`Migration complete: ${file}`);
  }

  await pool.end();
  logger.info('All migrations complete');
}

migrate().catch(err => {
  logger.error({ err }, 'Migration failed');
  process.exit(1);
});
