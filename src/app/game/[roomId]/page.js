// src/app/lobby/[roomId]/page.js
'use client';

import { useEffect, useState, useCallback } from 'react';
import { getWebSocket, sendMessage, onMessage } from '../../../lib/websocket';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import TeamPanel from '@/components/TeamPanel'; 

export default function LobbyPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();

  const roomIdFromParams = params.roomId;
  const nickname = searchParams.get('nickname') || ''; 
  const isCreator = searchParams.get('create') === 'true';

  const [gameState, setGameState] = useState(null);
  const [currentPlayerId, setCurrentPlayerId] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  // --- ЛОГИКА ОТПРАВКИ СООБЩЕНИЙ СЕРВЕРУ ---

  const sendAction = useCallback((type, payload = {}) => {
    sendMessage(type, { ...payload, roomId: gameState?.roomId || roomIdFromParams });
  }, [gameState, roomIdFromParams]);

  const handleChangeTeam = (team) => {
    sendAction('CHANGE_TEAM', { team });
  };

  const handleChangeRole = (role) => {
    sendAction('CHANGE_ROLE', { role });
  };
  
  const handleStartGame = () => {
    // Отправляем запрос на старт. Сервер проверит валидацию
    sendAction('START_GAME');
  };
  
  // --- ЛОГИКА СИНХРОНИЗАЦИИ ИГРЫ ---

  useEffect(() => {
    if (!nickname) {
      router.push('/');
      return;
    }

    const ws = getWebSocket();
    
    // --- 1. ЛОГИКА ИНИЦИАЛИЗАЦИИ И ПОДКЛЮЧЕНИЯ ---
    
    const sendInitialMessage = () => {
      if (isCreator) {
        sendMessage('CREATE_ROOM', { nickname });
      } else {
        sendMessage('JOIN_ROOM', { roomId: roomIdFromParams, nickname });
      }
    };

    let waitForConnection = null;
    if (ws.readyState === WebSocket.OPEN) {
        sendInitialMessage();
    } else {
        waitForConnection = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
                clearInterval(waitForConnection);
                sendInitialMessage();
            }
        }, 100);
    }
    
    // --- 2. ЛОГИКА ОБРАБОТКИ СООБЩЕНИЙ СЕРВЕРА ---
    
    const unsubscribe = onMessage((message) => {
      const { type, payload } = message;
      
      switch (type) {
        case 'ROOM_CREATED':
        case 'GAME_STATE_UPDATE':
          setGameState(payload);
          setError(''); // Очищаем ошибку при успешном обновлении состояния
          
          if (payload.players && payload.players.length > 0) {
            const current = payload.players.find(p => p.nickname === nickname);
            if (current) {
                setCurrentPlayerId(current.id);
            }
          }
          
          // Проверяем статус игры для автоматического перенаправления
          if (payload.gameStatus === 'playing') {
             router.push(`/game/${payload.roomId}`);
          }
          break;
          
        case 'ERROR':
          // Устанавливаем ошибку, полученную от сервера (напр., "Комната заполнена")
          setError(payload.message);
          console.error('Server error:', payload.message);
          break;
          
        default:
          console.warn('Unhandled message type:', type, payload);
      }
    });

    return () => {
      if (waitForConnection) clearInterval(waitForConnection);
    };
  }, [nickname, roomIdFromParams, isCreator, router]); 

  // --- ЛОГИКА ОТОБРАЖЕНИЯ ---

  const copyToClipboard = () => {
    // ... (функция копирования) ...
    navigator.clipboard.writeText(gameState.roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  
  if (!gameState || !currentPlayerId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-beige-light">
        <p className="text-xl text-gray-700">Загрузка комнаты...</p>
      </div>
    );
  }

  const currentPlayer = gameState.players.find(p => p.id === currentPlayerId);
  const redPlayers = gameState.players.filter(p => p.team === 'red');
  const bluePlayers = gameState.players.filter(p => p.team === 'blue');
  
  // --- ИСПРАВЛЕНИЕ: СТРОГАЯ ПРОВЕРКА ДЛЯ КНОПКИ "НАЧАТЬ ИГРУ" ---
  const redSpymasters = gameState.players.filter(p => p.team === 'red' && p.role === 'spymaster').length;
  const blueSpymasters = gameState.players.filter(p => p.team === 'blue' && p.role === 'spymaster').length;
  const redOperatives = gameState.players.filter(p => p.team === 'red' && p.role === 'operative').length;
  const blueOperatives = gameState.players.filter(p => p.team === 'blue' && p.role === 'operative').length;

  const canStartGame = 
      redSpymasters >= 1 && 
      blueSpymasters >= 1 && 
      redOperatives >= 1 && 
      blueOperatives >= 1;
  // --- КОНЕЦ ИСПРАВЛЕНИЯ ---
    
  const isCurrentPlayerSpymaster = currentPlayer?.role === 'spymaster';

  return (
    <div className="container mx-auto p-4 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Лобби</h1>
      
      {error && (
        <div className="bg-red-200 border border-red-team p-3 mb-4 rounded text-red-700 font-medium">
          ❌ Ошибка: {error}
        </div>
      )}
      
      {/* Секция ID комнаты */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6 flex items-center justify-between">
        <span className="text-lg font-medium">ID комнаты: <span className="font-extrabold text-blue-team">{gameState.roomId}</span></span>
        <button 
          onClick={copyToClipboard} 
          className="ml-4 px-4 py-2 bg-blue-team text-white rounded-md hover:bg-blue-800 transition duration-150"
        >
          {copied ? 'Скопировано!' : 'Копировать'}
        </button>
      </div>

      {/* Секция Настроек (Выбор команды/роли) */}
      <div className="bg-white p-4 rounded-lg shadow-md mb-6">
        <h2 className="text-xl font-semibold mb-3">Настройки</h2>
        
        <div className="flex space-x-4 mb-4">
          {/* Выбор команды */}
          <button 
            onClick={() => handleChangeTeam('red')}
            className={`px-4 py-2 rounded-md transition duration-150 ${currentPlayer?.team === 'red' ? 'bg-red-team text-white' : 'bg-red-200 text-red-team hover:bg-red-300'}`}
          >
            Красная
          </button>
          <button 
            onClick={() => handleChangeTeam('blue')}
            className={`px-4 py-2 rounded-md transition duration-150 ${currentPlayer?.team === 'blue' ? 'bg-blue-team text-white' : 'bg-blue-200 text-blue-team hover:bg-blue-300'}`}
          >
            Синяя
          </button>
        </div>
        
        <div className="flex space-x-4">
          {/* Выбор роли */}
          <button 
            onClick={() => handleChangeRole('spymaster')}
            // Логика отключения: если в команде уже есть Капитан (кроме нас самих)
            // (Лучше это делать через проверку на стороне сервера, но можно и на клиенте)
            className={`px-4 py-2 rounded-md transition duration-150 ${currentPlayer?.role === 'spymaster' ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-800 hover:bg-gray-400'}`}
          >
            Капитан
          </button>
          <button 
            onClick={() => handleChangeRole('operative')}
            className={`px-4 py-2 rounded-md transition duration-150 ${currentPlayer?.role === 'operative' ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-800 hover:bg-gray-400'}`}
          >
            Оперативник
          </button>
        </div>
      </div>
      
      {/* Секция Команд и Игроков */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* TeamPanel для Красной команды */}
        <TeamPanel 
          team="red" 
          players={redPlayers} 
          currentPlayerId={currentPlayerId} 
        />
        
        {/* TeamPanel для Синей команды */}
        <TeamPanel 
          team="blue" 
          players={bluePlayers} 
          currentPlayerId={currentPlayerId} 
        />
      </div>

      {/* Кнопка Начать игру */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        {!canStartGame && (
          <p className="text-yellow-700 bg-yellow-100 p-3 rounded mb-3 text-center font-medium">
            Для начала игры требуется **минимум 4 игрока**: 1 Капитан и 1 Оперативник в каждой из двух команд.
          </p>
        )}
        <button
          onClick={handleStartGame}
          disabled={!canStartGame}
          className={`w-full py-3 rounded-md text-white font-bold transition duration-150 ${canStartGame ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-400 cursor-not-allowed'}`}
        >
          Начать игру
        </button>
      </div>

    </div>
  );
}