// models/index.js
// Declares the relationship between User and Workout: one User has many
// Workouts. Sequelize uses this to auto-generate the foreign key
// (Workout.userId) and helper methods (user.getWorkouts(), etc.).

const sequelize = require('../config/database');
const User = require('./User');
const Workout = require('./Workout');

User.hasMany(Workout, { foreignKey: 'userId', onDelete: 'CASCADE' });
Workout.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Workout };
