import { Server } from 'socket.io';
import mongoose from 'mongoose';
import * as dotenv from 'dotenv';
import { addWin, addLoss } from '../services/userStats.js';

dotenv.config();

// MongoDB connection
mongoose
  .connect(
    'mongodb+srv://marcoaotrpaiva:Carecinha2@tictactoe.pxhxt0o.mongodb.net/tictactoe'
  )
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.error('❌ MongoDB error:', err));

interface Player {
  id: string;
  name: string;
}

interface GameState {
  turn: 'X' | 'O';
  over: boolean;
}

const rooms: Record<string, Player[]> = {};
const boards: Record<string, (string | null)[]> = {};
const gameStates: Record<string, GameState> = {};
const rematchVotes: Record<string, Set<string>> = {};
const chatHistory: Record<string, { sender: string; message: string }[]> = {};

function checkWinner(board: (string | null)[]): string | null {
  const wins = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of wins) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  return null;
}

const io = new Server(3000, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('Connected:', socket.id);

  // CREATE ROOM
  socket.on(
    'createRoom',
    ({ roomId, playerName }: { roomId: string; playerName: string }) => {
      rooms[roomId] = [{ id: socket.id, name: playerName }];
      boards[roomId] = Array(9).fill(null);
      gameStates[roomId] = { turn: 'X', over: false };
      chatHistory[roomId] = [];
      socket.join(roomId);
    }
  );

  // CHAT
  socket.on(
    'chat:send',
    ({ roomId, message }: { roomId: string; message: string }) => {
      const players = rooms[roomId];
      if (!players) return;

      const sender = players.find((p) => p.id === socket.id);
      if (!sender) return;

      if (!chatHistory[roomId]) chatHistory[roomId] = [];

      const chatMessage = { sender: sender.name, message };
      chatHistory[roomId].push(chatMessage);

      io.to(roomId).emit('chat:message', chatMessage);
    }
  );

  // JOIN ROOM
  socket.on(
    'joinRoom',
    ({ roomId, playerName }: { roomId: string; playerName: string }) => {
      const players = rooms[roomId];
      if (!players) return socket.emit('noSuchRoom');
      if (players.length >= 2) return socket.emit('roomFull');

      players.push({ id: socket.id, name: playerName });
      socket.join(roomId);

      // Send chat history to new player
      if (chatHistory[roomId]) {
        socket.emit('chat:history', chatHistory[roomId]);
      }

      const symbols: Record<string, 'X' | 'O'> = {
        [players[0].id]: 'X',
        [players[1].id]: 'O',
      };

      io.to(roomId).emit('startGame', {
        symbols,
        turn: gameStates[roomId].turn,
        player1: players[0].name,
        player2: players[1].name,
      });

      io.to(roomId).emit('boardState', {
        board: boards[roomId],
        turn: gameStates[roomId].turn,
        player1: players[0].name,
        player2: players[1].name,
      });
    }
  );

  // PLAY MOVE
  socket.on(
    'playMove',
    async ({
      roomId,
      index,
      playerSymbol,
    }: {
      roomId: string;
      index: number;
      playerSymbol: 'X' | 'O';
    }) => {
      const board = boards[roomId];
      const state = gameStates[roomId];
      const players = rooms[roomId];
      if (!board || !state || state.over) return;
      if (board[index] !== null) return;
      if (playerSymbol !== state.turn) return;

      board[index] = playerSymbol;

      const winner = checkWinner(board);
      if (winner) {
        state.over = true;

        const winnerPlayer = players.find(
          (_, i) => (winner === 'X' && i === 0) || (winner === 'O' && i === 1)
        );
        const loserPlayer = players.find((p) => p.id !== winnerPlayer?.id);

        if (winnerPlayer && loserPlayer) {
          await addWin(winnerPlayer.name);
          await addLoss(loserPlayer.name);
        }

        io.to(roomId).emit('boardState', {
          board,
          turn: state.turn,
          player1: players[0].name,
          player2: players[1].name,
        });

        io.to(roomId).emit('gameOver', {
          winner: winnerPlayer?.name,
          loser: loserPlayer?.name,
          player1: players[0].name,
          player2: players[1].name,
        });

        return;
      }

      state.turn = state.turn === 'X' ? 'O' : 'X';

      io.to(roomId).emit('boardState', {
        board,
        turn: state.turn,
        player1: players[0].name,
        player2: players[1].name,
      });
    }
  );

  // REMATCH LOGIC
  socket.on('requestRematch', () => {
    const roomId = Object.keys(rooms).find((r) =>
      rooms[r].some((p) => p.id === socket.id)
    );
    if (!roomId) return;

    if (!rematchVotes[roomId]) rematchVotes[roomId] = new Set();
    rematchVotes[roomId].add(socket.id);

    socket.to(roomId).emit('rematchRequested');
  });

  socket.on('acceptRematch', () => {
    const roomId = Object.keys(rooms).find((r) =>
      rooms[r].some((p) => p.id === socket.id)
    );
    if (!roomId) return;

    rematchVotes[roomId].add(socket.id);

    if (rematchVotes[roomId].size === 2) {
      rematchVotes[roomId].clear();
      boards[roomId] = Array(9).fill(null);
      gameStates[roomId] = { turn: 'X', over: false };

      const players = rooms[roomId];
      io.to(roomId).emit('startRematch', {
        board: boards[roomId],
        turn: 'X',
        player1: players[0].name,
        player2: players[1].name,
      });
    }
  });

  socket.on('declineRematch', () => {
    const roomId = Object.keys(rooms).find((r) =>
      rooms[r].some((p) => p.id === socket.id)
    );
    if (!roomId) return;

    rematchVotes[roomId]?.clear();
    io.to(roomId).emit('rematchDeclined');
  });

  // DISCONNECT
  socket.on('disconnect', () => {
    for (const roomId in rooms) {
      rooms[roomId] = rooms[roomId].filter((p) => p.id !== socket.id);
      if (rooms[roomId].length === 0) {
        delete rooms[roomId];
        delete boards[roomId];
        delete gameStates[roomId];
        delete chatHistory[roomId];
      }
    }
  });
});

console.log('✅ Socket.IO server running on port 3000');
