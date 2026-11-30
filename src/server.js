require('dotenv').config();
const app = require('./app');
const db = require('./config/db');

const port = Number(process.env.PORT || 3002);
(async () => {
  try {
    await db.query('SELECT 1');
    app.listen(port, () => console.log(`Product Service: http://localhost:${port}`));
  } catch (error) {
    console.error('Unable to connect to MySQL:', error.message);
    process.exit(1);
  }
})();
