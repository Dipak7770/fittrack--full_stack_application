// routes/dashboard.js
// Aggregates a user's raw workout rows into summary numbers: total
// sessions, total minutes, calories burned, and a per-week breakdown for
// a trend chart. This is the "reporting/analytics" advanced feature.

const express = require('express');
const { Workout } = require('../models');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

// GET /api/dashboard/summary?userId=  (trainers only — a regular user is
// always restricted to their own stats, regardless of what they pass in)
router.get('/summary', async (req, res) => {
  try {
    const { userId } = req.query;
    const targetUserId = req.user.role === 'trainer' && userId ? userId : req.user.id;

    const workouts = await Workout.findAll({ where: { userId: targetUserId } });

    const totalWorkouts = workouts.length;
    const totalMinutes = workouts.reduce((sum, w) => sum + w.durationMinutes, 0);
    const totalCalories = workouts.reduce((sum, w) => sum + (w.caloriesBurned || 0), 0);

    // group by ISO week for a simple trend line
    const byWeek = {};
    workouts.forEach((w) => {
      const d = new Date(w.date);
      const week = `${d.getFullYear()}-W${String(Math.ceil((d.getDate()) / 7)).padStart(2, '0')}-${d.getMonth() + 1}`;
      byWeek[week] = (byWeek[week] || 0) + w.durationMinutes;
    });

    const typeBreakdown = {};
    workouts.forEach((w) => {
      typeBreakdown[w.type] = (typeBreakdown[w.type] || 0) + 1;
    });

    res.json({
      totalWorkouts,
      totalMinutes,
      totalCalories,
      weeklyMinutes: Object.entries(byWeek).map(([week, minutes]) => ({ week, minutes })),
      typeBreakdown,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
