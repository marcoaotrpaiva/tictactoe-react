import { io } from 'socket.io-client';

const clientSocket = io('http://localhost:3000');

export default clientSocket;
