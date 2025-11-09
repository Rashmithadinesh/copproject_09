
const mysql = require('mysql2');

const db = mysql.createConnection({
  host: '127.0.0.1',
  user: 'root',      
  password: '',       
  database: 'campaign_db',
  port: 3306
});


db.connect(err => {
  if (err) {
    console.error('❌ MySQL Connection Failed:', err);
    return;
  }
  console.log('✅ MySQL Connected');

  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS campaigns (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      start_date DATE,
      end_date DATE,
      budget DECIMAL(10,2),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(createTableQuery, err => {
    if (err) console.error('❌ Error creating table:', err);
    else console.log('✅ Table "campaigns" exists (or created).');
  });
});

module.exports = db;
