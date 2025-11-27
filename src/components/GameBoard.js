'use client';

import Card from './Card';

export default function GameBoard({ gameState, currentPlayer, onRevealCard, onEndTurn, onNewGame }) {
  const isSpymaster = currentPlayer?.role === 'spymaster';
  const isCurrentTeamTurn = currentPlayer?.team === gameState.currentTeam;
  const canReveal = isCurrentTeamTurn && !isSpymaster && gameState.gameStatus === 'playing';

  return (
    <div className="space-y-6">
      {/* Информационная панель */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-4">
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Красная команда</div>
              <div className="text-3xl font-bold text-red-600">
                {gameState.redScore}
              </div>
            </div>
            <div className="text-2xl text-gray-400">:</div>
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-1">Синяя команда</div>
              <div className="text-3xl font-bold text-blue-600">
                {gameState.blueScore}
              </div>
            </div>
          </div>

          <div className="text-center">
            {gameState.gameStatus === 'playing' && (
              <div className="flex items-center gap-2">
                <span className="text-gray-600">Ход:</span>
                <span
                  className={`px-4 py-2 rounded-lg font-bold ${
                    gameState.currentTeam === 'red'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-blue-100 text-blue-700'
                  }`}
                >
                  {gameState.currentTeam === 'red' ? 'Красная' : 'Синяя'}
                </span>
              </div>
            )}
            {gameState.gameStatus === 'finished' && gameState.winner && (
              <div className="flex flex-col gap-2">
                <span
                  className={`px-6 py-3 rounded-lg font-bold text-xl ${
                    gameState.winner === 'red'
                      ? 'bg-red-500 text-white'
                      : 'bg-blue-500 text-white'
                  }`}
                >
                  Победа {gameState.winner === 'red' ? 'красных' : 'синих'}!
                </span>
                <button
                  onClick={onNewGame}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition"
                >
                  Новая игра
                </button>
              </div>
            )}
          </div>

          {isCurrentTeamTurn && !isSpymaster && gameState.gameStatus === 'playing' && (
            <button
              onClick={onEndTurn}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-lg font-semibold transition shadow-md"
            >
              Закончить ход
            </button>
          )}
        </div>

        {currentPlayer && (
          <div className="text-center text-sm text-gray-600 mt-4 p-3 bg-gray-50 rounded-lg">
            Вы:{' '}
            <span
              className={`font-bold ${
                currentPlayer.team === 'red' ? 'text-red-600' : 'text-blue-600'
              }`}
            >
              {currentPlayer.team === 'red' ? 'Красная команда' : 'Синяя команда'}
            </span>
            {' | '}
            <span className="font-bold">
              {currentPlayer.role === 'spymaster' ? 'Капитан' : 'Оперативник'}
            </span>
          </div>
        )}
      </div>

      {/* Игровое поле */}
      <div className="grid grid-cols-5 gap-3">
        {gameState.cards.map((card, index) => (
          <Card
            key={index}
            card={card}
            index={index}
            isSpymaster={isSpymaster}
            onReveal={onRevealCard}
            disabled={!canReveal}
          />
        ))}
      </div>

      {/* Подсказки */}
      {isSpymaster && gameState.gameStatus === 'playing' && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
          <p className="text-yellow-800 font-semibold">
            Вы капитан! Давайте подсказки своей команде (используйте голосовой чат или текстовый мессенджер)
          </p>
        </div>
      )}
    </div>
  );
}
