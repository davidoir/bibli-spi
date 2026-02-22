const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.resolve(__dirname, 'dev.db');
const migrationPath = path.resolve(__dirname, 'prisma', 'migrations', '20260118211303_init', 'migration.sql');

const db = new sqlite3.Database(dbPath);

const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

console.log('Applying migration...');

db.exec(migrationSQL, (err) => {
  if (err) {
    console.error('Error applying migration:', err.message);
  } else {
    console.log('Migration applied successfully');
  }
  db.close();
});
