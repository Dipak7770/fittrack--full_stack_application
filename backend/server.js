// server.js
// Entry point. Sets up middleware, mounts routes, syncs the database,
// and starts the HTTP server.

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const workoutRoutes = require('./routes/workouts');
const dashboardRoutes = require('./routes/dashboard');
const userRoutes = require('./routes/users');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;

// { alter: true } lets Sequelize auto-update the table schema during
// development as models change, without needing manual migrations
sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => console.log(`FitTrack API running on port ${PORT}`));
});
