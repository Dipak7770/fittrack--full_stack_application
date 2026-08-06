// config/database.js
// Sets up the Sequelize ORM connection. Using SQLite for local dev — a
// single file database, no separate DB server to install or configure.
// Swapping to PostgreSQL for production later only means changing the
// `dialect` and connection details here, since Sequelize abstracts the
// underlying SQL engine from the rest of the app.

const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'fittrack.db'),
  logging: false, // set to console.log if you want to see raw SQL while debugging
});

module.exports = sequelize;
