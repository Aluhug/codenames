// src/lib/redis.js
import { createClient } from 'redis';

let redisClient = null;

export async function getRedisClient() {
  if (!redisClient) {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
    });

    redisClient.on('error', (err) => console.error('Redis Client Error', err));
    
    await redisClient.connect();
    console.log('✅ Redis connected');
  }

  return redisClient;
}

// Хелперы для работы с Redis
export const RedisHelper = {
  // Комнаты
  async saveRoom(roomId, gameState) {
    const client = await getRedisClient();
    await client.set(`room:${roomId}`, JSON.stringify(gameState), {
      EX: 60 * 60 * 24, // 24 часа
    });
  },

  async getRoom(roomId) {
    const client = await getRedisClient();
    const data = await client.get(`room:${roomId}`);
    return data ? JSON.parse(data) : null;
  },

  async deleteRoom(roomId) {
    const client = await getRedisClient();
    await client.del(`room:${roomId}`);
  },

  async getAllRooms() {
    const client = await getRedisClient();
    const keys = await client.keys('room:*');
    const rooms = [];
    
    for (const key of keys) {
      const data = await client.get(key);
      if (data) {
        rooms.push(JSON.parse(data));
      }
    }
    
    return rooms;
  },

  // Словари
  async saveDictionary(language, theme, words) {
    const client = await getRedisClient();
    await client.set(`dict:${language}:${theme}`, JSON.stringify(words));
  },

  async getDictionary(language, theme) {
    const client = await getRedisClient();
    const data = await client.get(`dict:${language}:${theme}`);
    return data ? JSON.parse(data) : null;
  },

  // Игроки
  async savePlayer(nickname, stats) {
    const client = await getRedisClient();
    await client.set(`player:${nickname}`, JSON.stringify(stats));
  },

  async getPlayer(nickname) {
    const client = await getRedisClient();
    const data = await client.get(`player:${nickname}`);
    return data ? JSON.parse(data) : null;
  },

  async updatePlayerStats(nickname, wins, gamesPlayed) {
    const client = await getRedisClient();
    const player = await this.getPlayer(nickname) || { 
      nickname, 
      wins: 0, 
      gamesPlayed: 0,
      createdAt: new Date().toISOString()
    };
    
    player.wins = wins;
    player.gamesPlayed = gamesPlayed;
    player.updatedAt = new Date().toISOString();
    
    await this.savePlayer(nickname, player);
  },
};
