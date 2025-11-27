// src/lib/websocket.js
'use client';

let ws = null;
let reconnectTimeout = null;
// Хранилище для всех активных обработчиков сообщений
const messageHandlers = new Set(); 

export function getWebSocket() {
  if (!ws || ws.readyState === WebSocket.CLOSED) {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      console.log('✅ WebSocket connected');
      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
      }
    };
    
    ws.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
    };
    
    ws.onclose = () => {
      console.log('🔌 WebSocket disconnected');
      // Пробуем переподключиться через 3 секунды
      reconnectTimeout = setTimeout(() => {
        console.log('🔄 Reconnecting...');
        getWebSocket();
      }, 3000);
    };

    // Глобальный обработчик для всех зарегистрированных слушателей
    ws.onmessage = (event) => {
        try {
            const message = JSON.parse(event.data);
            messageHandlers.forEach(handler => handler(message));
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    };
  }
  
  return ws;
}

export function sendMessage(type, payload) {
  const socket = getWebSocket();
  
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, payload }));
  } else {
    console.warn('WebSocket is not open. ReadyState:', socket.readyState);
  }
}

/**
 * Регистрирует обработчик сообщений.
 * @param {function} callback - Функция для обработки сообщения.
 * @returns {function} Функция для отписки (cleanup).
 */
export function onMessage(callback) {
  // Добавляем новый обработчик в Set
  messageHandlers.add(callback);
  
  // Возвращаем функцию, которая удалит обработчик
  return () => {
    messageHandlers.delete(callback);
  };
}

export function closeWebSocket() {
  if (ws) {
    ws.close();
    ws = null;
  }
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }
}