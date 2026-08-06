// models/Workout.js
// Each row is one logged exercise session. `type` is an ENUM so the
// frontend's filter dropdown always matches real values in the database —
// no risk of typos like "Cardo" creating an unfilterable orphan category.

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Workout = sequelize.define('Workout', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  type: {
    type: DataTypes.ENUM('cardio', 'strength', 'flexibility', 'sports'),
    allowNull: false,
  },
  durationMinutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  caloriesBurned: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  notes: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
});

module.exports = Workout;
