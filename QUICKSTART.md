# 🚀 Быстрый старт CodeNames v2

## Установка Redis

### macOS:
```bash
brew install redis
brew services start redis
```

### Ubuntu/Linux:
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

### Docker:
```bash
docker run -d -p 6379:6379 redis:latest
```

### Windows:
Используйте WSL или скачайте с [redis.io](https://redis.io/download)

## Запуск проекта

```bash
# 1. Распаковать
tar -xzf codenames-v2.tar.gz
cd codenames-v2

# 2. Установить зависимости
npm install

# 3. Запустить
npm run dev
```

Откройте: **http://localhost:3000**

## Проверка Redis

```bash
redis-cli ping
# Должно вывести: PONG
```

## Тестирование

1. Откройте **2 окна браузера**
2. Создайте комнату в первом
3. Присоединитесь во втором по ID
4. Играйте!

---

**Если Redis не установлен** - проект не запустится!  
Сначала установите Redis, затем запускайте проект.
