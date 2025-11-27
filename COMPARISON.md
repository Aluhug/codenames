# 🔄 CodeNames: v1 vs v2

## Сравнение версий

| Аспект | v1 (TypeScript + Socket.io) | v2 (JavaScript + Redis) |
|--------|----------------------------|------------------------|
| **Язык** | TypeScript | JavaScript |
| **WebSocket** | Socket.io | Native ws |
| **База данных** | В памяти (Map) | Redis |
| **Словари** | Жестко закодированы | Хранятся в Redis |
| **Игроки** | Временные | Сохраняются в Redis |
| **Статистика** | Нет | Да (wins, gamesPlayed) |
| **Переподключение** | Базовое | Автоматическое |
| **Размер** | 37 KB | 19 KB |
| **ORM** | Нет | Prisma (опц) |

## 🎯 Когда использовать v1

- Быстрый прототип без БД
- Не нужно сохранять данные
- Минимальная зависимость от внешних сервисов
- Обучение TypeScript
- Изучение Socket.io

## 🎯 Когда использовать v2

- ✅ **Нужна персистентность данных**
- ✅ **Статистика игроков**
- ✅ **Кастомные словари**
- ✅ **Продакшен деплой**
- ✅ **Масштабируемость**
- ✅ **Изучение Redis**

## 📊 Производительность

| Метрика | v1 | v2 |
|---------|----|----|
| Время запуска | Быстрее | Медленнее (Redis) |
| Использование памяти | Больше | Меньше |
| Скорость игры | Одинаково | Одинаково |
| Персистентность | ❌ | ✅ |
| Горизонтальное масштабирование | ❌ | ✅ |

## 🔧 Миграция с v1 на v2

### Что изменилось в коде

#### WebSocket клиент

**v1 (Socket.io):**
```typescript
import { io } from 'socket.io-client';
const socket = io();
socket.emit('create-room', { roomId, nickname });
socket.on('room-created', (data) => {});
```

**v2 (Native WebSocket):**
```javascript
import { getWebSocket, sendMessage, onMessage } from '@/lib/websocket';
const ws = getWebSocket();
sendMessage('CREATE_ROOM', { nickname });
onMessage((message) => {
  if (message.type === 'ROOM_CREATED') {}
});
```

#### Хранение данных

**v1:**
```javascript
// В памяти
const rooms = new Map();
rooms.set(roomId, gameState);
```

**v2:**
```javascript
// В Redis
import { RedisHelper } from '@/lib/redis';
await RedisHelper.saveRoom(roomId, gameState);
const gameState = await RedisHelper.getRoom(roomId);
```

## 🚀 Новые возможности v2

### 1. Словари в Redis

```javascript
// Добавление нового словаря
await RedisHelper.saveDictionary('ru', 'it', [
  'сервер', 'код', 'баг', 'компилятор', 'рефакторинг',
  // ...
]);

// Использование
const words = await getDictionary('ru', 'it');
```

### 2. Статистика игроков

```javascript
// Сохранение игрока
await RedisHelper.savePlayer('Dominus', {
  nickname: 'Dominus',
  wins: 0,
  gamesPlayed: 0,
});

// Обновление статистики
await RedisHelper.updatePlayerStats('Dominus', 5, 10);
// 5 побед из 10 игр
```

### 3. Автоматическое переподключение

```javascript
// В websocket.js
ws.onclose = () => {
  console.log('Переподключение...');
  setTimeout(() => getWebSocket(), 3000);
};
```

## 📦 Файловая структура

### Новые файлы в v2:

```
codenames-v2/
├── src/lib/
│   ├── redis.js         ← НОВОЕ: Redis клиент
│   └── websocket.js     ← ИЗМЕНЕНО: Native WS
├── prisma/
│   └── schema.prisma    ← НОВОЕ: Prisma схема
└── .env.local           ← НОВОЕ: Redis URL
```

### Изменены:

- `server.js` - Native WebSocket вместо Socket.io
- `src/lib/dictionary.js` - Интеграция с Redis
- Все компоненты - JavaScript вместо TypeScript

## 🎓 Обучение

### Изучайте v1, если хотите узнать:
- TypeScript
- Socket.io
- State management в памяти

### Изучайте v2, если хотите узнать:
- Redis
- Native WebSocket
- Персистентность данных
- Масштабируемые приложения

## 🔮 Будущее

### Планы для v2:

- [ ] Поддержка кластера Redis
- [ ] MongoDB через Prisma
- [ ] Расширенная статистика
- [ ] История игр
- [ ] Рейтинговая система
- [ ] API для мобильных приложений

## 💡 Рекомендации

**Используйте v1 для:**
- Обучения и прототипирования
- Быстрых демо
- Локальной игры

**Используйте v2 для:**
- ✅ Продакшена
- ✅ Проектов с долгой историей
- ✅ Когда нужна статистика
- ✅ Кастомизации словарей

## 🎯 Вердикт

| Критерий | Победитель |
|----------|-----------|
| Простота установки | v1 |
| Функциональность | v2 ✅ |
| Продакшен-готовность | v2 ✅ |
| Обучение | v1 |
| Масштабируемость | v2 ✅ |
| Скорость разработки | v1 |

**Общий победитель: v2** 🏆

v2 - это production-ready версия с полноценной БД и возможностью масштабирования.

---

**Выбирайте версию под свои задачи! 🎮**
