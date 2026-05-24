import 'dotenv/config';
import app from './app';
import { pool, initDb } from './config/db';

const PORT = process.env.PORT ?? 3000;

async function start(): Promise<void> {
  await pool.query('SELECT 1');
  await initDb();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
