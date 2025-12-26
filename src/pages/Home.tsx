import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Home.css';

type User = {
  username: string;
};

type LocationState = {
  user?: User;
};

export default function Home(): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  const user = state?.user;

  const [joinId, setJoinId] = useState<string>('');

  if (!user) return <p className="info-text">Please login first.</p>;

  const handleJoin = () => {
    if (joinId.trim()) {
      navigate(`/game/${joinId}`, {
        state: { action: 'join', user: { ...user }, symbol: 'O' },
      });
    }
  };

  const createGame = () => {
    const roomId = Math.random().toString(36).substring(2, 10);
    navigate(`/game/${roomId}`, {
      state: { action: 'create', user: { ...user }, symbol: 'X' },
    });
  };

  return (
    <div className="home-page">
      <div className="home-content">
        <header className="home-header">
          <h1>Tic Tac Toe Arena</h1>
          <p>
            Welcome, <span className="username">{user.username}</span>!
          </p>
        </header>

        <section className="actions">
          <button className="btn btn-create" onClick={createGame}>
            Create New Game
          </button>

          <div className="join-group">
            <input
              className="input-room"
              value={joinId}
              onChange={(e) => setJoinId(e.target.value)}
              placeholder="Enter Room ID"
            />
            <button className="btn btn-join" onClick={handleJoin}>
              Join Game
            </button>
          </div>
        </section>

        <section className="board-preview">
          <div className="circle"></div>
          <div className="board">
            <div className="line horizontal" style={{ top: '33%' }} />
            <div className="line horizontal" style={{ top: '66%' }} />
            <div className="line vertical" style={{ left: '33%' }} />
            <div className="line vertical" style={{ left: '66%' }} />
          </div>
        </section>
      </div>
    </div>
  );
}
