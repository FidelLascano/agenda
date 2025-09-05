
import 'reflect-metadata';
import { createDataSource } from '../data-source';

async function main() {
  const cmd = process.argv[2] || 'up';
  const ds = await createDataSource();
  await ds.initialize();
  try {
    if (cmd === 'up') {
      const migrations = await ds.runMigrations({ transaction: 'all' });
      console.log('Applied migrations:', migrations.map(m => m.name));
    } else if (cmd === 'down' || cmd === 'revert') {
      await ds.undoLastMigration({ transaction: 'all' });
      console.log('Reverted last migration.');
    } else {
      console.error('Unknown command. Use: up | down');
      process.exitCode = 1;
    }
  } finally {
    await ds.destroy();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
