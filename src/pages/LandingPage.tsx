import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import './LandingPage.css';

type Move = {
  symbol: 'X' | 'O';
  top: string;
  left: string;
  delay: number;
};

export default function LandingPage(): JSX.Element {
  const navigate = useNavigate();

  // Example game: X wins diagonally (top-left to bottom-right)
  const moves: Move[] = [
    { symbol: 'X', top: '16.5%', left: '16.5%', delay: 0.5 }, // X
    { symbol: 'O', top: '16.5%', left: '50%', delay: 1 }, // O
    { symbol: 'X', top: '50%', left: '50%', delay: 1.5 }, // X
    { symbol: 'O', top: '50%', left: '16.5%', delay: 2 }, // O
    { symbol: 'X', top: '83.5%', left: '83.5%', delay: 2.5 }, // X winning move
  ];

  return (
    <>
      <Navbar />
      <div className="landing-page">
        <div className="landing-content">
          <h1 className="landing-title">Play your friend, win points</h1>

          <section className="board-preview">
            <div className="board">
              {/* Grid lines */}
              <div className="line horizontal" style={{ top: '33%' }} />
              <div className="line horizontal" style={{ top: '66%' }} />
              <div className="line vertical" style={{ left: '33%' }} />
              <div className="line vertical" style={{ left: '66%' }} />

              {/* Animate moves */}
              {moves.map((move, index) => (
                <div
                  key={index}
                  className="xo"
                  style={{
                    top: move.top,
                    left: move.left,
                    animationDelay: `${move.delay}s`,
                  }}
                >
                  {move.symbol}
                </div>
              ))}

              {/* Diagonal winning line (top-left to bottom-right) */}
              <div className="winning-line diagonal"></div>
            </div>
          </section>

          <div className="landing-buttons">
            <button className="btn btn-play" onClick={() => navigate('/login')}>
              Play Game
            </button>
            <button className="btn btn-leaderboard">Leaderboards</button>
          </div>
        </div>
      </div>
    </>
  );
}
