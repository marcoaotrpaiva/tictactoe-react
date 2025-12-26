import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000'); // connect to your server

type Message = {
  sender: string;
  message: string;
};

export default function Chat({ roomId }: { roomId: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Join room and receive messages
  useEffect(() => {
    socket.emit('joinRoom', {
      roomId,
      playerName: 'Player' + Math.floor(Math.random() * 100),
    });

    socket.on('chat:history', (history: Message[]) => {
      setMessages(history);
    });

    socket.on('chat:message', (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off('chat:history');
      socket.off('chat:message');
    };
  }, [roomId]);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!text.trim()) return;

    socket.emit('chat:send', { roomId, message: text });
    setText('');
  };

  return (
    <div
      style={{
        width: 300,
        border: '1px solid #ccc',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          flex: 1,
          padding: 8,
          overflowY: 'auto',
          maxHeight: 200,
          background: '#f9f9f9',
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              padding: '6px 10px',
              margin: '4px 0',
              borderRadius: 12,
              background: '#e0e0e0',
              maxWidth: '80%',
            }}
          >
            <strong>{m.sender}:</strong> {m.message}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        placeholder="Type a message"
        style={{ border: 'none', borderTop: '1px solid #ccc', padding: 8 }}
      />
    </div>
  );
}
