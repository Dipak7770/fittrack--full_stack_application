import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [clients, setClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState('');
  const { user } = useAuth();
  const isTrainer = user?.role === 'trainer';

  // Trainers get a list of clients to choose from
  useEffect(() => {
    if (isTrainer) {
      api.get('/users/clients').then(({ data }) => setClients(data));
    }
  }, [isTrainer]);

  // Reload the summary whenever the selected client changes
  useEffect(() => {
    const params = isTrainer && selectedClientId ? { userId: selectedClientId } : {};
    setSummary(null);
    api.get('/dashboard/summary', { params }).then(({ data }) => setSummary(data));
  }, [isTrainer, selectedClientId]);

  const viewingClient = isTrainer && selectedClientId
    ? clients.find((c) => String(c.id) === String(selectedClientId))
    : null;

  return (
    <div className="dashboard-page">
      <h2>Welcome back, {user?.name}</h2>

      {isTrainer && (
        <div className="client-selector">
          <label>
            Viewing dashboard for:
            <select value={selectedClientId} onChange={(e) => setSelectedClientId(e.target.value)}>
              <option value="">Myself ({user.name})</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {!summary ? (
        <p>Loading dashboard...</p>
      ) : (
        <>
          {viewingClient && <p className="viewing-banner">Showing stats for client: {viewingClient.name}</p>}

          <div className="stat-cards">
            <div className="stat-card">
              <span className="stat-value">{summary.totalWorkouts}</span>
              <span className="stat-label">Total workouts</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{summary.totalMinutes}</span>
              <span className="stat-label">Total minutes</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{summary.totalCalories}</span>
              <span className="stat-label">Calories burned</span>
            </div>
          </div>

          <h3>Weekly activity</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={summary.weeklyMinutes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="minutes" stroke="#2563eb" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>

          <h3>Breakdown by type</h3>
          <ul className="type-breakdown">
            {Object.entries(summary.typeBreakdown).map(([type, count]) => (
              <li key={type}>{type}: {count}</li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
