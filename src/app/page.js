'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();
  const [nickname, setNickname] = useState('');
  const [roomId, setRoomId] = useState('');
  const [error, setError] = useState('');

  const generateRoomId = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleCreateRoom = () => {
    if (!nickname.trim()) {
      setError('Введите никнейм');
      return;
    }

    const newRoomId = generateRoomId();
    router.push(`/lobby/${newRoomId}?nickname=${encodeURIComponent(nickname)}&create=true`);
  };

  const handleJoinRoom = () => {
    if (!nickname.trim()) {
      setError('Введите никнейм');
      return;
    }

    if (!roomId.trim()) {
      setError('Введите ID комнаты');
      return;
    }

    router.push(`/lobby/${roomId.toUpperCase()}?nickname=${encodeURIComponent(nickname)}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          CodeNames
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Онлайн игра в слова и ассоциации
        </p>

        <div className="space-y-6">
          <div>
            <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 mb-2">
              Ваш никнейм
            </label>
            <input
              id="nickname"
              type="text"
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                setError('');
              }}
              placeholder="Введите никнейм"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              maxLength={20}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleCreateRoom}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Создать комнату
          </button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">или</span>
            </div>
          </div>

          <div>
            <label htmlFor="roomId" className="block text-sm font-medium text-gray-700 mb-2">
              ID комнаты
            </label>
            <input
              id="roomId"
              type="text"
              value={roomId}
              onChange={(e) => {
                setRoomId(e.target.value.toUpperCase());
                setError('');
              }}
              placeholder="Введите ID комнаты"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition uppercase"
              maxLength={6}
            />
          </div>

          <button
            onClick={handleJoinRoom}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
          >
            Присоединиться
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Как играть:</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>• В каждой команде есть капитан и оперативники</li>
            <li>• Капитаны видят цвета карточек</li>
            <li>• Капитан дает подсказки своей команде</li>
            <li>• Первая команда, открывшая все свои карты, побеждает</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
