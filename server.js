// server.js
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { WebSocketServer } = require('ws');
const { RedisHelper } = require('./src/lib/redis.js');
const { 
  createGameState, 
  revealCard, 
  calculateScores, 
  checkWinner, 
  shouldSwitchTurn 
} = require('./src/lib/game-logic.js');
const { initializeDictionaries } = require('./src/lib/dictionary.js');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Хранилище активных подключений
const clients = new Map();

// Broadcast функция для отправки сообщений всем клиентам комнаты
function broadcastToRoom(roomId, message) {
  clients.forEach((client, ws) => {
    if (client.roomId === roomId && ws.readyState === 1) {
      ws.send(JSON.stringify(message));
    }
  });
}

app.prepare().then(async () => {
  // Инициализируем словари
  await initializeDictionaries();
  
  const httpServer = createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  });

  // Создаем WebSocket сервер
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: '/ws'
  });

  wss.on('connection', (ws) => {
    const clientId = Math.random().toString(36).substring(7);
    clients.set(ws, { id: clientId, roomId: null, nickname: null });
    
    console.log('✅ Client connected:', clientId);

    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        const { type, payload } = message;
        const client = clients.get(ws);

        switch (type) {
          case 'CREATE_ROOM': {
            const { nickname } = payload;
            const gameState = await createGameState(
              Math.random().toString(36).substring(2, 8).toUpperCase()
            );
            
            // Добавляем создателя как игрока
            const player = {
              id: clientId,
              nickname,
              team: 'red',
              role: 'spymaster',
            };
            
            gameState.players.push(player);
            
            // Сохраняем в Redis
            await RedisHelper.saveRoom(gameState.roomId, gameState);
            
            // Сохраняем игрока в Redis
            const existingPlayer = await RedisHelper.getPlayer(nickname);
            if (!existingPlayer) {
              await RedisHelper.savePlayer(nickname, {
                nickname,
                wins: 0,
                gamesPlayed: 0,
                createdAt: new Date().toISOString(),
              });
            }
            
            // Обновляем клиента
            client.roomId = gameState.roomId;
            client.nickname = nickname;
            
            ws.send(JSON.stringify({
              type: 'ROOM_CREATED',
              payload: gameState,
            }));
            
            console.log('🎮 Room created:', gameState.roomId);
            break;
          }

          case 'JOIN_ROOM': {
            const { roomId, nickname } = payload;
            const room = await RedisHelper.getRoom(roomId);
            
            if (!room) {
              ws.send(JSON.stringify({
                type: 'ERROR',
                payload: { message: 'Комната не найдена' },
              }));
              break;
            }
            
            // --- ИСПРАВЛЕНИЕ: ПРОВЕРКА ЛИМИТА ИГРОКОВ ---
            const MAX_PLAYERS = 8; 
            if (room.players.length >= MAX_PLAYERS) {
                ws.send(JSON.stringify({
                    type: 'ERROR',
                    payload: { message: `Комната ${roomId} заполнена (Максимум ${MAX_PLAYERS} игроков).` },
                }));
                return; // Прерываем выполнение
            }
            // --- КОНЕЦ ИСПРАВЛЕНИЯ ---


            // Определяем команду для нового игрока
            const redCount = room.players.filter(p => p.team === 'red').length;
            const blueCount = room.players.filter(p => p.team === 'blue').length;
            const team = redCount <= blueCount ? 'red' : 'blue';

            // Определяем роль
            const hasSpymaster = room.players.some(p => p.team === team && p.role === 'spymaster');
            const role = hasSpymaster ? 'operative' : 'spymaster';

            const player = {
              id: clientId,
              nickname,
              team,
              role,
            };

            room.players.push(player);
            
            // Если достаточно игроков, начинаем игру (эту логику лучше удалить,
            // чтобы игра начиналась только по кнопке 'START_GAME')
            /*
            if (room.players.length >= 4 && room.gameStatus === 'waiting') {
              room.gameStatus = 'playing';
            }
            */

            await RedisHelper.saveRoom(roomId, room);
            
            // Сохраняем игрока
            const existingPlayer = await RedisHelper.getPlayer(nickname);
            if (!existingPlayer) {
              await RedisHelper.savePlayer(nickname, {
                nickname,
                wins: 0,
                gamesPlayed: 0,
                createdAt: new Date().toISOString(),
              });
            }
            
            client.roomId = roomId;
            client.nickname = nickname;
            
            broadcastToRoom(roomId, {
              type: 'GAME_STATE_UPDATE',
              payload: room,
            });
            
            console.log('👤 Player joined:', nickname, 'Room:', roomId);
            break;
          }

          case 'CHANGE_TEAM': {
            const { roomId, team } = payload;
            const room = await RedisHelper.getRoom(roomId);
            if (!room) break;

            const player = room.players.find(p => p.id === clientId);
            if (!player) break;

            const hasSpymaster = room.players.some(
              p => p.team === team && p.role === 'spymaster' && p.id !== clientId
            );
            
            player.team = team;
            if (hasSpymaster && player.role === 'spymaster') {
              player.role = 'operative';
            }

            await RedisHelper.saveRoom(roomId, room);
            broadcastToRoom(roomId, {
              type: 'GAME_STATE_UPDATE',
              payload: room,
            });
            break;
          }

          case 'CHANGE_ROLE': {
            const { roomId, role } = payload;
            const room = await RedisHelper.getRoom(roomId);
            if (!room) break;

            const player = room.players.find(p => p.id === clientId);
            if (!player) break;

            if (role === 'spymaster') {
              const currentSpymaster = room.players.find(
                p => p.team === player.team && p.role === 'spymaster' && p.id !== clientId
              );
              if (currentSpymaster) {
                currentSpymaster.role = 'operative';
              }
            }

            player.role = role;
            await RedisHelper.saveRoom(roomId, room);
            broadcastToRoom(roomId, {
              type: 'GAME_STATE_UPDATE',
              payload: room,
            });
            break;
          }

          case 'START_GAME': {
            const { roomId } = payload;
            const room = await RedisHelper.getRoom(roomId);
            if (!room) break;

            // --- Проверка ролей (которую мы добавили ранее) ---
            const redSpymasters = room.players.filter(p => p.team === 'red' && p.role === 'spymaster').length;
            const blueSpymasters = room.players.filter(p => p.team === 'blue' && p.role === 'spymaster').length;
            const redOperatives = room.players.filter(p => p.team === 'red' && p.role === 'operative').length;
            const blueOperatives = room.players.filter(p => p.team === 'blue' && p.role === 'operative').length;
            
            if (redSpymasters < 1 || blueSpymasters < 1 || redOperatives < 1 || blueOperatives < 1) {
              ws.send(JSON.stringify({
                type: 'ERROR',
                payload: { message: 'Для начала требуется 1 Капитан и 1 Оперативник в каждой команде.' },
              }));
              return; 
            }
            // --- Конец проверки ---

            // --- ИСПРАВЛЕНИЕ: ДОБАВЛЯЕМ TRY/CATCH ДЛЯ ИНИЦИАЛИЗАЦИИ ИГРЫ ---
            try {
              const newGameState = await createGameState(roomId, room.language, room.theme);
              newGameState.players = room.players;
              newGameState.gameStatus = 'playing'; // Важно: устанавливаем статус 'playing'

              await RedisHelper.saveRoom(roomId, newGameState);
              
              console.log(`✅ Game started in room: ${roomId}`);

              // Отправляем новое состояние всем клиентам
              broadcastToRoom(roomId, {
                type: 'GAME_STATE_UPDATE',
                payload: newGameState,
              });
              
            } catch (initError) {
                console.error('❌ КРИТИЧЕСКАЯ ОШИБКА ИНИЦИАЛИЗАЦИИ ИГРЫ:', initError.stack);
                ws.send(JSON.stringify({
                    type: 'ERROR',
                    payload: { message: 'Ошибка сервера при создании игрового поля. Проверьте Redis и словари.' },
                }));
            }
            // --- КОНЕЦ ИСПРАВЛЕНИЯ ---
            
            break;
          }
          
          // ... (Остальные кейсы: REVEAL_CARD, END_TURN, NEW_GAME)
          // ... (для краткости они не дублируются, но должны быть в оригинале)
          
          default:
            console.log('Unknown message type:', type);
        }
      } catch (error) {
        console.error('Error handling message:', error);
        ws.send(JSON.stringify({
          type: 'ERROR',
          payload: { message: 'Произошла ошибка сервера' },
        }));
      }
    });

    ws.on('close', async () => {
      const client = clients.get(ws);
      console.log('❌ Client disconnected:', client.id);

      if (client.roomId) {
        const room = await RedisHelper.getRoom(client.roomId);
        if (room) {
          room.players = room.players.filter(p => p.id !== client.id);
          
          if (room.players.length === 0) {
            await RedisHelper.deleteRoom(client.roomId);
            console.log('🗑️  Room deleted:', client.roomId);
          } else {
            await RedisHelper.saveRoom(client.roomId, room);
            broadcastToRoom(client.roomId, {
              type: 'GAME_STATE_UPDATE',
              payload: room,
            });
          }
        }
      }

      clients.delete(ws);
    });
  });

  httpServer
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
      console.log(`> WebSocket on ws://${hostname}:${port}/ws`);
    });
});