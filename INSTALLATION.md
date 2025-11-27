# 📦 Полная инструкция по установке CodeNames v2

## Системные требования

- **Node.js** 18.0 или выше
- **Redis** 6.0 или выше
- **npm** или **yarn**

## Часть 1: Установка Redis

Redis - это база данных в памяти, которая используется для хранения словарей и информации об игроках.

### macOS (через Homebrew)

```bash
# Установка Homebrew (если еще нет)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Установка Redis
brew install redis

# Запуск Redis
brew services start redis

# Проверка
redis-cli ping
# Должно вывести: PONG
```

### Ubuntu/Debian

```bash
# Обновление пакетов
sudo apt-get update

# Установка Redis
sudo apt-get install redis-server

# Запуск Redis
sudo systemctl start redis

# Автозапуск при старте системы
sudo systemctl enable redis

# Проверка
redis-cli ping
# Должно вывести: PONG
```

### Windows

**Вариант 1: WSL (рекомендуется)**
```bash
# В WSL Ubuntu
sudo apt-get update
sudo apt-get install redis-server
sudo service redis-server start
redis-cli ping
```

**Вариант 2: Windows Redis**
1. Скачайте Redis с [GitHub](https://github.com/microsoftarchive/redis/releases)
2. Распакуйте архив
3. Запустите `redis-server.exe`
4. В другом терминале: `redis-cli.exe ping`

### Docker (любая ОС)

```bash
# Запуск Redis в контейнере
docker run -d \
  --name redis \
  -p 6379:6379 \
  redis:latest

# Проверка
docker exec -it redis redis-cli ping
# Должно вывести: PONG

# Остановка
docker stop redis

# Запуск снова
docker start redis
```

### Redis Cloud (бесплатный удаленный Redis)

1. Зарегистрируйтесь на [redis.com/cloud](https://redis.com/try-free/)
2. Создайте бесплатную базу данных
3. Скопируйте URL подключения
4. Используйте его в `.env.local`:
```env
REDIS_URL=redis://default:password@redis-12345.cloud.redislabs.com:12345
```

## Часть 2: Установка проекта

```bash
# 1. Распаковать архив
tar -xzf codenames-v2.tar.gz
cd codenames-v2

# 2. Установить зависимости
npm install

# 3. Создать файл окружения
cp .env.example .env.local

# 4. Настроить Redis URL (если нужно)
nano .env.local
# Или используйте любой редактор
```

### Настройка .env.local

```env
NODE_ENV=development
PORT=3000

# Локальный Redis
REDIS_URL=redis://localhost:6379

# Или удаленный Redis
# REDIS_URL=redis://username:password@host:port

# MongoDB (опционально, для Prisma)
DATABASE_URL="mongodb://localhost:27017/codenames"
```

## Часть 3: Запуск

```bash
# Режим разработки
npm run dev

# Проект запустится на http://localhost:3000
```

Откройте браузер и перейдите на **http://localhost:3000**

## Проверка работы

### 1. Проверка Redis

```bash
# Подключение к Redis CLI
redis-cli

# Внутри CLI:
> ping
PONG

> KEYS *
(empty array)  # Или список ключей, если уже играли

> exit
```

### 2. Проверка приложения

1. Откройте http://localhost:3000
2. Введите никнейм
3. Создайте комнату
4. Вы должны попасть в лобби

### 3. Проверка мультиплеера

1. Откройте **второе окно браузера** (или другой браузер)
2. Введите другой никнейм
3. Присоединитесь к комнате по ID
4. Вы должны увидеть обоих игроков в лобби

## Возможные проблемы

### ❌ Redis не подключается

**Ошибка:** `Error: connect ECONNREFUSED 127.0.0.1:6379`

**Решение:**
```bash
# Проверьте, запущен ли Redis
redis-cli ping

# Если не работает, запустите Redis:

# macOS
brew services start redis

# Linux
sudo systemctl start redis

# Docker
docker start redis
```

### ❌ WebSocket не работает

**Симптомы:** Игра не обновляется в реальном времени

**Решение:**
1. Проверьте консоль браузера (F12)
2. Должно быть сообщение: `✅ WebSocket connected`
3. Если нет - перезапустите сервер

### ❌ Порт 3000 занят

**Ошибка:** `Error: listen EADDRINUSE: address already in use :::3000`

**Решение:**
```bash
# Найдите процесс
lsof -i :3000

# Убейте процесс (macOS/Linux)
kill -9 <PID>

# Или измените порт в .env.local
PORT=3001
```

### ❌ Ошибки при установке npm

**Решение:**
```bash
# Очистите кэш
npm cache clean --force

# Удалите node_modules
rm -rf node_modules package-lock.json

# Переустановите
npm install
```

### ❌ Словари не загружаются

**Симптомы:** Пустые карточки или одинаковые слова

**Решение:**
```bash
# Очистите Redis
redis-cli
> FLUSHALL
> exit

# Перезапустите сервер
npm run dev
```

## Производственный деплой

### Подготовка

```bash
# 1. Сборка
npm run build

# 2. Запуск в продакшене
npm start
```

### С использованием PM2

```bash
# Установка PM2
npm install -g pm2

# Запуск
pm2 start server.js --name codenames

# Автозапуск при старте системы
pm2 startup
pm2 save

# Логи
pm2 logs codenames

# Остановка
pm2 stop codenames

# Перезапуск
pm2 restart codenames
```

### Docker деплой

```bash
# Создайте Dockerfile
cat > Dockerfile << 'EOF'
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
EOF

# Создайте docker-compose.yml
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis

  redis:
    image: redis:latest
    ports:
      - "6379:6379"
EOF

# Запуск
docker-compose up -d
```

## Проверка установки

### Чеклист ✅

- [ ] Node.js 18+ установлен (`node --version`)
- [ ] Redis установлен и запущен (`redis-cli ping`)
- [ ] Проект распакован
- [ ] `npm install` выполнен успешно
- [ ] `.env.local` создан и настроен
- [ ] `npm run dev` запускается без ошибок
- [ ] Браузер открывает http://localhost:3000
- [ ] Можно создать комнату
- [ ] Можно присоединиться к комнате
- [ ] WebSocket подключается
- [ ] Игра работает в реальном времени

## Полезные команды

```bash
# Проверка версий
node --version
npm --version
redis-cli --version

# Логи Redis
tail -f /usr/local/var/log/redis.log  # macOS
journalctl -u redis -f                 # Linux

# Очистка Redis
redis-cli FLUSHALL

# Просмотр ключей в Redis
redis-cli KEYS '*'

# Получение значения
redis-cli GET room:ABCD12

# Мониторинг Redis
redis-cli MONITOR
```

## Следующие шаги

После успешной установки:

1. Прочитайте [README.md](README.md) для общей информации
2. Изучите [QUICKSTART.md](QUICKSTART.md) для быстрого старта
3. Начните играть!

## Поддержка

Если проблема не решена:

1. Проверьте логи сервера в терминале
2. Проверьте консоль браузера (F12)
3. Проверьте подключение к Redis (`redis-cli ping`)
4. Перезапустите все сервисы

---

**Приятной игры! 🎮**
