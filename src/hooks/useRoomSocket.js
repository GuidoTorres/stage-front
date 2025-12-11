import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function useRoomSocket(roomId) {
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(null);
  const socketRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // 1. Obtener el estado inicial de la sala vía HTTP
    const fetchInitialState = async () => {
      try {
        const response = await fetch(`${API_URL}/api/rooms/${roomId}`);
        if (!response.ok) {
          throw new Error('No se pudo encontrar la sala.');
        }
        const data = await response.json();
        setRoom(data);
      } catch (err) {
        setError(err.message);
        if (err.message === 'No se pudo encontrar la sala.') {
          console.log('Sala no encontrada, redirigiendo a la página principal...');
          navigate('/');
        }
      }
    };

    fetchInitialState();

    // 2. Conectar con Socket.IO para actualizaciones en tiempo real
    socketRef.current = io(API_URL);
    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('Conectado al servidor de sockets!');
      socket.emit('joinRoom', roomId);
    });

    socket.on('update', (updatedRoom) => {
      setRoom(updatedRoom);
    });

    socket.on('disconnect', () => {
      console.log('Desconectado del servidor de sockets.');
    });

    // Limpieza al desmontar el componente
    return () => {
      socket.disconnect();
    };

  }, [roomId]);

  return { room, error };
}
