import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useLocation, useParams } from 'react-router-dom';
import './Room.css';

interface BoardState {
  board: (string | null)[];
  turn: 'X' | 'O';
}

interface GameOverState {
  winner: string;
  loser: string;
  scores: Record<string, number>;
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
  const [player1, setPlayer1] = useState<string>(user.username);
  const [player2, setPlayer2] = useState<string>('');
  const [scores, setScores] = useState<Record<string, number>>({});
  const [gameOver, setGameOver] = useState(false);
  const [rematchPending, setRematchPending] = useState(false);
  const [incomingRematch, setIncomingRematch] = useState(false);

  useEffect(() => {
    const socket = io('http://localhost:3000');
    socketRef.current = socket;

    socket.on('connect', () => {
      if (action === 'create')
        socket.emit('createRoom', { roomId, playerName: user.username });
      else socket.emit('joinRoom', { roomId, playerName: user.username });
    });

    socket.on('startGame', ({ symbols, turn, player1, player2, scores }) => {
      setSymbol(symbols[socket.id]);
      setTurn(turn);
      setPlayer1(player1);
      setPlayer2(player2);
      setScores(scores);
    });

    socket.on('boardState', ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
    });

    socket.on('gameOver', ({ winner, loser, scores }: GameOverState) => {
      setGameOver(true);
      setScores(scores);
      if (winner === user.username) alert('You win!');
      else if (loser === user.username) alert('You lost!');
      else alert("It's a draw!");
    });

    socket.on('rematchRequested', () => setIncomingRematch(true));
    socket.on('startRematch', ({ board, turn }: BoardState) => {
      setBoard(board);
      setTurn(turn);
      setGameOver(false);
      setIncomingRematch(false);
      setRematchPending(false);
    });
    socket.on('rematchDeclined', () => {
      alert('Opponent declined the rematch.');
      setIncomingRematch(false);
      setRematchPending(false);
    });

    return () => socket.disconnect();
  }, [roomId, action, user.username]);

  const handleCellClick = (index: number) => {
    if (gameOver || board[index] || turn !== symbol) return;
    socketRef.current?.emit('playMove', {
      roomId,
      index,
      playerSymbol: symbol,
    });
  };

  const requestRematch = () => {
    socketRef.current?.emit('requestRematch');
    setRematchPending(true);
  };
  const acceptRematch = () =>
    socketRef.current?.emit('acceptRematch') && setIncomingRematch(false);
  const declineRematch = () =>
    socketRef.current?.emit('declineRematch') && setIncomingRematch(false);

  return (
    <div className="room-container">
      <h2>Room: {roomId}</h2>
      <p>
        {player1} ({scores[player1] || 0}) - {player2} ({scores[player2] || 0})
      </p>
      <p>
        Your Symbol: {symbol} | Turn: {turn}
      </p>
      <div className="room-board-container">
        {board.map((cell, i) => (
          <div
            key={i}
            onClick={() => handleCellClick(i)}
            style={{
              width: 60,
              height: 60,
              border: '1px solid black',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              fontSize: 24,
              backgroundColor: cell ? '#f0f0f0' : '#fff',
              cursor:
                cell || turn !== symbol || gameOver ? 'not-allowed' : 'pointer',
            }}
          >
            {cell}
          </div>
        ))}
      </div>

      {gameOver && !rematchPending && !incomingRematch && (
        <button onClick={requestRematch}>Request Rematch</button>
      )}
      {rematchPending && <p>Waiting for opponent...</p>}
      {incomingRematch && (
        <div>
          <p>Opponent wants a rematch.</p>
          <button onClick={acceptRematch}>Accept</button>
          <button onClick={declineRematch}>Decline</button>
        </div>
      )}
    </div>
  );
}
