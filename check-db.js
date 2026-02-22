const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'dev.db');

const db = new sqlite3.Database(dbPath);

console.log('Checking database tables...');

db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
  if (err) {
    console.error('Error querying tables:', err.message);
  } else {
    console.log('Tables found:', rows.map(row => row.name));
  }
  
  console.log('\nChecking Book table...');
  db.all("PRAGMA table_info(Book)", (err, info) => {
    if (err) {
      console.error('Error getting table info:', err.message);
    } else {
      console.log('Book table columns:', info);
    }
    
    console.log('\nChecking if table exists...');
    db.get("SELECT COUNT(*) as count FROM Book", (err, result) => {
      if (err) {
        console.error('Error checking table existence:', err.message);
      } else {
        console.log('Number of rows in Book table:', result.count);
      }
      db.close();
    });
  });
});
