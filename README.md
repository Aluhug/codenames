# CodeNames v2.0 - С Redis и WebSocket

Веб-приложение для игры в CodeNames с мультиплеером в реальном времени.

## 🆕 Новый стек технологий

- **Next.js 14** - React фреймворк (JavaScript, не TypeScript)
- **Redis** - база данных для хранения словарей и игроков
- **Native WebSocket (ws)** - нативные WebSocket из Node.js
- **Tailwind CSS** - стилизация
- **Prisma** - ORM (опционально, для MongoDB)

## ✨ Особенности

- ✅ Мультиплеер в реальном времени через WebSocket
- ✅ Хранение словарей в Redis
- ✅ Сохранение никнеймов игроков в Redis
- ✅ Автоматическое переподключение
- ✅ Полная типизация игровой логики
- ✅ Русский и английский словари (1000+ слов)

## 📋 Требования

- **Node.js** 18+ 
- **Redis** сервер (локальный или удаленный)

## 🚀 Быстрый старт

### 1. Установка Redis

#### macOS (Homebrew):
```bash
brew install redis
brew services start redis
```

#### Ubuntu/Debian:
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

#### Windows:
Скачайте Redis с [официального сайта](https://redis.io/download) или используйте WSL.

#### Docker:
```bash
docker run -d -p 6379:6379 redis:latest
```

### 2. Установка проекта

```bash
# Распаковать архив
tar -xzf codenames-v2.tar.gz
cd codenames-v2

# Установить зависимости
npm install

# Скопировать .env файл
cp .env.example .env.local

# Запустить
npm run dev
```

Откройте браузер: **http://localhost:3000**

## 🔧 Конфигурация

### .env.local

```env
NODE_ENV=development
PORT=3000
REDIS_URL=redis://localhost:6379
```

Если Redis на другом хосте:
```env
REDIS_URL=redis://username:password@host:6379
```

## 🎮 Как играть

1. **Создайте комнату** или присоединитесь по ID
2. **Выберите команду** (красная/синяя) и роль (капитан/оперативник)
3. **Начните игру** (минимум 1 игрок в каждой команде)
4. **Капитаны** видят цвета всех карточек и дают подсказки
5. **Оперативники** открывают карточки по подсказкам

### Правила:
- 9/8 своих карточек + 7 нейтральных + 1 убийца
- Открыли свою карточку → ход продолжается
- Открыли чужую/нейтральную → ход переходит
- Открыли убийцу → **проигрыш!**

## 📚 Структура проекта

```
codenames-v2/
├── server.js              # WebSocket сервер + Next.js
├── prisma/
│   └── schema.prisma      # Prisma схема (опционально)
└── src/
    ├── app/               # Next.js страницы
    │   ├── page.js        # Главная
    │   ├── lobby/[roomId] # Лобби
    │   └── game/[roomId]  # Игра
    ├── components/        # React компоненты
    │   ├── Card.js
    │   ├── GameBoard.js
    │   └── TeamPanel.js
    └── lib/               # Библиотеки
        ├── redis.js       # Redis клиент и хелперы
        ├── dictionary.js  # Словари (1000+ слов)
        ├── game-logic.js  # Игровая логика
        └── websocket.js   # WebSocket клиент
```

## 🗄️ Redis структура данных

### Комнаты
```
Key: room:{roomId}
Value: JSON с gameState
TTL: 24 часа
```

### Словари
```
Key: dict:{language}:{theme}
Value: JSON array слов
```

### Игроки
```
Key: player:{nickname}
Value: JSON с статистикой
```

## 📡 WebSocket события

### От клиента → серверу:

| Событие | Параметры | Описание |
|---------|-----------|----------|
| `CREATE_ROOM` | `{ nickname }` | Создать комнату |
| `JOIN_ROOM` | `{ roomId, nickname }` | Присоединиться |
| `CHANGE_TEAM` | `{ roomId, team }` | Сменить команду |
| `CHANGE_ROLE` | `{ roomId, role }` | Сменить роль |
| `START_GAME` | `{ roomId }` | Начать игру |
| `REVEAL_CARD` | `{ roomId, cardIndex }` | Открыть карточку |
| `END_TURN` | `{ roomId }` | Закончить ход |
| `NEW_GAME` | `{ roomId }` | Новая игра |

### От сервера → клиенту:

| Событие | Данные | Описание |
|---------|--------|----------|
| `ROOM_CREATED` | `GameState` | Комната создана |
| `GAME_STATE_UPDATE` | `GameState` | Обновление состояния |
| `ERROR` | `{ message }` | Ошибка |

## 🧪 Тестирование

1. Откройте **2 окна браузера**
2. В первом создайте комнату
3. Скопируйте ID комнаты
4. Во втором присоединитесь по ID
5. Выберите разные команды
6. Начните игру!

## 🐛 Решение проблем

### Redis не подключается
```bash
# Проверьте, запущен ли Redis
redis-cli ping
# Ответ должен быть: PONG

# Проверьте порт
netstat -an | grep 6379
```

### WebSocket не работает
- Проверьте консоль браузера (F12)
- Убедитесь, что сервер запущен
- Проверьте, нет ли блокировки WebSocket

### Ошибка при установке
```bash
# Очистите кэш
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 🔄 Отличия от v1

| Аспект | v1 | v2 |
|--------|----|----|
| Язык | TypeScript | JavaScript |
| БД | В памяти | Redis |
| WebSocket | Socket.io | Native ws |
| Словари | В коде | В Redis |
| Игроки | Временные | Сохраняются |
| ORM | Нет | Prisma (опц) |

## 📈 Планы развития

- [ ] Таймер на ход
- [ ] Размеры полей (4x4, 6x6)
- [ ] Темы словарей
- [ ] Статистика игроков
- [ ] История игр
- [ ] Рейтинг

## 🛠️ Команды

```bash
# Разработка
npm run dev

# Продакшен
npm run build
npm start

# Проверка Redis
redis-cli
> KEYS *
> GET room:ABCD12
```

## 📝 Лицензия

MIT

---

**Сделано с ❤️ и Redis**
