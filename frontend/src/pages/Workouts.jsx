import { useEffect, useState } from 'react';
import api from '../api/client';

const TYPES = ['cardio', 'strength', 'flexibility', 'sports'];

export default function Workouts() {
  const [workouts, setWorkouts] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [order, setOrder] = useState('DESC');
  const [form, setForm] = useState({ type: 'cardio', durationMinutes: '', caloriesBurned: '', date: '', notes: '' });

  async function loadWorkouts() {
    const params = { sortBy, order };
    if (filterType) params.type = filterType;
    const { data } = await api.get('/workouts', { params });
    setWorkouts(data);
  }

  useEffect(() => { loadWorkouts(); }, [filterType, sortBy, order]);

  async function handleAdd(e) {
    e.preventDefault();
    await api.post('/workouts', form);
    setForm({ type: 'cardio', durationMinutes: '', caloriesBurned: '', date: '', notes: '' });
    loadWorkouts();
  }

  async function handleDelete(id) {
    await api.delete(`/workouts/${id}`);
    loadWorkouts();
  }

  return (
    <div className="workouts-page">
      <h2>Your Workouts</h2>

      <form className="add-workout" onSubmit={handleAdd}>
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="number" placeholder="Duration (min)" value={form.durationMinutes}
          onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} required />
        <input type="number" placeholder="Calories" value={form.caloriesBurned}
          onChange={(e) => setForm({ ...form, caloriesBurned: e.target.value })} />
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
        <input placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        <button type="submit">Log workout</button>
      </form>

      <div className="filters">
        <label>
          Filter by type:
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
            <option value="">All</option>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label>
          Sort by:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="date">Date</option>
            <option value="durationMinutes">Duration</option>
            <option value="caloriesBurned">Calories</option>
          </select>
        </label>
        <label>
          Order:
          <select value={order} onChange={(e) => setOrder(e.target.value)}>
            <option value="DESC">Newest/Highest first</option>
            <option value="ASC">Oldest/Lowest first</option>
          </select>
        </label>
      </div>

      <table>
        <thead>
          <tr><th>Date</th><th>Type</th><th>Duration</th><th>Calories</th><th>Notes</th><th></th></tr>
        </thead>
        <tbody>
          {workouts.map((w) => (
            <tr key={w.id}>
              <td>{w.date}</td>
              <td>{w.type}</td>
              <td>{w.durationMinutes} min</td>
              <td>{w.caloriesBurned ?? '—'}</td>
              <td>{w.notes ?? '—'}</td>
              <td><button onClick={() => handleDelete(w.id)}>Delete</button></td>
            </tr>
          ))}
          {workouts.length === 0 && (
            <tr><td colSpan={6}>No workouts logged yet.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
