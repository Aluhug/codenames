// src/lib/game-logic.js
import { getRandomWords, getDictionary } from './dictionary.js';

/**
 * Инициализирует игровое поле (карточки и цвета)
 * @param {number} gridSize - Размер сетки (по умолчанию 5x5)
 * @param {string} language - Язык словаря
 * @param {string} theme - Тема словаря
 * @returns {object} Объект с массивом карт и стартовой командой
 */
export async function initializeGame(gridSize = 5, language = 'ru', theme = 'general') {
  const totalCards = gridSize * gridSize; // 25
  const dictionary = await getDictionary(language, theme);
  
  // --- ИСПРАВЛЕНИЕ: СТРОГАЯ ПРОВЕРКА СЛОВАРЯ ---
  if (!Array.isArray(dictionary) || dictionary.length < totalCards) {
      // Выбрасываем ошибку, которая будет поймана в server.js
      throw new Error(`Словарь для языка ${language} не загружен или слишком мал. Требуется минимум ${totalCards} слов, найдено ${dictionary?.length || 0}.`);
  }
  // --- КОНЕЦ ИСПРАВЛЕНИЯ ---

  // Выбираем 25 случайных слов
  const words = getRandomWords(dictionary, totalCards);
  
  // Определяем команду, которая ходит первой (Красная или Синяя)
  const startingTeam = Math.random() > 0.5 ? 'red' : 'blue';
  
  // Распределение карточек: 9 для стартовой команды, 8 для другой
  const redCards = startingTeam === 'red' ? 9 : 8;
  const blueCards = startingTeam === 'blue' ? 9 : 8;
  const neutralCards = 7;
  const assassinCards = 1;
  
  // Создаем массив типов карт
  const types = [
    ...Array(redCards).fill('red'),
    ...Array(blueCards).fill('blue'),
    ...Array(neutralCards).fill('neutral'),
    ...Array(assassinCards).fill('assassin'),
  ];
  
  // Перемешиваем типы
  const shuffledTypes = types.sort(() => Math.random() - 0.5);
  
  // Создаем окончательный массив карт
  const cards = words.map((word, index) => ({
    word,
    type: shuffledTypes[index],
    revealed: false,
  }));
  
  return {
    cards,
    startingTeam,
    redTotal: redCards,
    blueTotal: blueCards,
  };
}

/**
 * Пересчитывает текущий счет команд (сколько карт осталось открыть)
 * @param {Array} cards - Массив игровых карт
 * @returns {{red: number, blue: number}} Текущий счет
 */
export function calculateScores(cards) {
  const red = cards.filter(c => c.type === 'red' && !c.revealed).length;
  const blue = cards.filter(c => c.type === 'blue' && !c.revealed).length;
  return { red, blue };
}

/**
 * Открывает карточку по индексу
 * @param {Array} cards - Текущий массив карт
 * @param {number} wordIndex - Индекс открываемой карты
 * @returns {Array} Обновленный массив карт
 */
export function revealCard(cards, wordIndex) {
  return cards.map((card, index) => 
    index === wordIndex ? { ...card, revealed: true } : card
  );
}

/**
 * Проверяет условия победы
 * @param {Array} cards - Текущий массив карт
 * @param {string} currentTeam - Команда, чей сейчас ход (для проверки убийцы)
 * @returns {string|null} 'red', 'blue', или null (если игра продолжается)
 */
export function checkWinner(cards, currentTeam) {
  const scores = calculateScores(cards);
  
  // 1. Проверяем, открыт ли убийца
  const assassinRevealed = cards.find(c => c.type === 'assassin' && c.revealed);
  if (assassinRevealed) {
    // Команда, которая ходила, проигрывает
    return currentTeam === 'red' ? 'blue' : 'red';
  }
  
  // 2. Проверяем, открыты ли все карты одной из команд
  if (scores.red === 0) return 'red';
  if (scores.blue === 0) return 'blue';
  
  return null;
}

/**
 * Определяет, должен ли ход перейти к другой команде
 * @param {object} revealedCard - Открытая карта
 * @param {string} currentTeam - Команда, чей сейчас ход
 * @returns {boolean} True, если ход должен переключиться
 */
export function shouldSwitchTurn(revealedCard, currentTeam) {
  // Ход переключается, если открыта карта чужой команды, нейтральная карта или убийца.
  return revealedCard.type !== currentTeam;
}

/**
 * Генерирует уникальный ID комнаты (используется для CreateRoom)
 * @returns {string} ID комнаты
 */
export function generateRoomId() {
  // Эта функция используется только в Home/page.js
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

/**
 * Создает полное начальное состояние игры для Redis
 * @param {string} roomId - ID комнаты
 * @param {string} language - Язык
 * @param {string} theme - Тема
 * @returns {object} Полное состояние игры (GameState)
 */
export async function createGameState(roomId, language = 'ru', theme = 'general') {
  // initializeGame теперь проверит словарь и выбросит ошибку, если нужно.
  const { cards, startingTeam, redTotal, blueTotal } = await initializeGame(5, language, theme); 
  const scores = calculateScores(cards);
  
  return {
    roomId,
    cards,
    currentTeam: startingTeam,
    redScore: scores.red, // Очки (сколько осталось)
    blueScore: scores.blue, // Очки (сколько осталось)
    redTotal, // Изначальное количество карт (9 или 8)
    blueTotal, // Изначальное количество карт (9 или 8)
    gameStatus: 'waiting', // 'waiting', 'playing', 'finished'
    winner: null,
    players: [],
    language,
    theme,
    createdAt: new Date().toISOString(),
  };
}
