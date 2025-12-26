// Leaderboard.tsx
import { useEffect, useState } from 'react';
import axios from 'axios';

interface User {
  username: string;
  wins: number;
}

export default function Leaderboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    axios
      .get('http://localhost:3001/api/leaderboard')
      .then((res) => setUsers(res.data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading leaderboard...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <div>
      <h2>Leaderboard</h2>
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Username</th>
            <th>Wins</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user, i) => (
            <tr key={user.username}>
              <td>{i + 1}</td>
              <td>{user.username}</td>
              <td>{user.wins}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
