import './Room.css';
import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useLocation, useParams } from 'react-router-dom';

interface BoardState {
  board: (string | null)[];
  turn: 'X' | 'O';
}

interface GameOverState {
  winner: string;
  loser: string;
}

interface LocationState {
  user: { username: string };
  action: 'create' | 'join';
  symbol: 'X' | 'O';
}

export default function Room() {
  const { roomId } = useParams<{ roomId: string }>();
  const location = useLocation();
  const {
    user,
    action,
    symbol: initialSymbol,
  } = location.state as LocationState;

  const socketRef = useRef<Socket | null>(null);

  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [symbol, setSymbol] = useState<'X' | 'O'>(initialSymbol);

  const [gameOver, setGameOver] = useState(false);
  const [rematchPending, setRematchPending] = useState(false);
  const [incomingRematch, setIncomingRematch] = useState(false);

  useEffect(() => {
    const socket = io('http://localhost:3000');
    socketRef.current = socket;

    socket.on('connect', () => {
      if (action === 'create') {
        socket.emit('createRoom', { roomId, playerName: user.username });
      } else {
        socket.emit('joinRoom', { roomId, playerName: user.username });
      }
    });

    socket.on('startGame', ({ symbols, turn }) => {
      setSymbol(symbols[socket.id]);
      setTurn(turn);
    });

    socket.on('boardState', ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
    });

    socket.on('gameOver', ({ winner, loser }: GameOverState) => {
      setGameOver(true);

      if (user.username === winner) alert('You win!');
      else if (user.username === loser) alert('You lose!');
      else alert("It's a draw!");
    });

    socket.on('rematchRequested', () => setIncomingRematch(true));
    socket.on('startRematch', ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
      setGameOver(false);
      setRematchPending(false);
      setIncomingRematch(false);
    });

    socket.on('rematchDeclined', () => {
      alert('Opponent declined the rematch.');
      setRematchPending(false);
      setIncomingRematch(false);
    });

    socket.on('roomFull', () => alert('Room is full!'));
    socket.on('noSuchRoom', () => alert('Room does not exist!'));

    return () => socket.disconnect();
  }, [roomId, action, user.username]);

  const handleCellClick = (index: number) => {
    if (gameOver) return;
    if (!symbol || board[index] || turn !== symbol) return;

    socketRef.current?.emit('playMove', {
      roomId,
      index,
      playerSymbol: symbol,
    });
  };

  const handleRequestRematch = () => {
    socketRef.current?.emit('requestRematch');
    setRematchPending(true);
  };

  const handleAcceptRematch = () => {
    socketRef.current?.emit('acceptRematch');
    setIncomingRematch(false);
  };

  const handleDeclineRematch = () => {
    socketRef.current?.emit('declineRematch');
    setIncomingRematch(false);
  };

  return (
    <div className="room-container">
      <h2 className="room-title">Room: {roomId}</h2>
      <p className="player-info">
        Player: <span className="username">{user.username}</span> | Your Symbol:{' '}
        <span className="symbol">{symbol}</span> | Turn:{' '}
        <span className="turn">{turn}</span>
      </p>

      <div className="board">
        {board.map((cell, i) => (
          <div
            key={i}
            className={`cell ${cell ? 'filled' : ''} ${
              turn !== symbol || gameOver ? 'disabled' : ''
            }`}
            onClick={() => handleCellClick(i)}
          >
            {cell}
          </div>
        ))}
      </div>

      {!rematchPending && !incomingRematch && gameOver && (
        <button className="btn rematch-btn" onClick={handleRequestRematch}>
          Request Rematch
        </button>
      )}

      {rematchPending && (
        <p className="status-msg">Waiting for opponent to accept...</p>
      )}

      {incomingRematch && (
        <div className="rematch-actions">
          <p>Opponent wants a rematch.</p>
          <button className="btn accept-btn" onClick={handleAcceptRematch}>
            Accept
          </button>
          <button className="btn decline-btn" onClick={handleDeclineRematch}>
            Decline
          </button>
        </div>
      )}
    </div>
  );
}
