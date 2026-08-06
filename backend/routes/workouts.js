// routes/workouts.js
// CRUD for workouts, plus the search/filter/sort logic the brief asks for.
// A regular user only ever sees their own workouts; a trainer can pass
// ?userId= to inspect a specific client's log (role-based access in action).

const express = require('express');
const { Op } = require('sequelize');
const { Workout, User } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect); // every route below requires a valid JWT

// GET /api/workouts?type=cardio&from=2026-01-01&to=2026-08-01&sortBy=date&order=DESC
router.get('/', async (req, res) => {
  try {
    const { type, from, to, sortBy = 'date', order = 'DESC', userId } = req.query;

    // A trainer may query another user's workouts; a regular user is
    // always restricted to their own, regardless of what they pass in
    const targetUserId = req.user.role === 'trainer' && userId ? userId : req.user.id;

    const where = { userId: targetUserId };
    if (type) where.type = type;
    if (from || to) {
      where.date = {};
      if (from) where.date[Op.gte] = from;
      if (to) where.date[Op.lte] = to;
    }

    const allowedSort = ['date', 'durationMinutes', 'caloriesBurned', 'type'];
    const sortField = allowedSort.includes(sortBy) ? sortBy : 'date';

    const workouts = await Workout.findAll({
      where,
      order: [[sortField, order === 'ASC' ? 'ASC' : 'DESC']],
    });

    res.json(workouts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/workouts
router.post('/', async (req, res) => {
  try {
    const { type, durationMinutes, caloriesBurned, notes, date } = req.body;
    const workout = await Workout.create({
      type, durationMinutes, caloriesBurned, notes, date,
      userId: req.user.id,
    });
    res.status(201).json(workout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/workouts/:id
router.put('/:id', async (req, res) => {
  try {
    const workout = await Workout.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!workout) return res.status(404).json({ error: 'Workout not found' });

    await workout.update(req.body);
    res.json(workout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/workouts/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Workout.destroy({ where: { id: req.params.id, userId: req.user.id } });
    if (!deleted) return res.status(404).json({ error: 'Workout not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
