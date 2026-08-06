// models/User.js
// Defines the User table and its behavior. The `beforeCreate` hook hashes
// the password automatically whenever a new User is saved, so plain-text
// passwords are never written to the database — bcrypt's hash is a one-way
// function, so even we (the developers) can't recover the original password.

const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  // role-based access: a 'trainer' can view all users' workouts,
  // a regular 'user' can only see their own
  role: {
    type: DataTypes.ENUM('user', 'trainer'),
    defaultValue: 'user',
  },
});

// Hash the password before the row is ever written to disk
User.beforeCreate(async (user) => {
  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(user.password, salt);
});

// Instance method used at login time to check a submitted password
// against the stored hash
User.prototype.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = User;
