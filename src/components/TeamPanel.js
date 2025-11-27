'use client';

export default function TeamPanel({ players, team, currentPlayerId }) {
  const teamPlayers = players.filter((p) => p.team === team);
  const bgColor = team === 'red' ? 'bg-red-50' : 'bg-blue-50';
  const borderColor = team === 'red' ? 'border-red-200' : 'border-blue-200';
  const textColor = team === 'red' ? 'text-red-700' : 'text-blue-700';

  return (
    <div className={`${bgColor} border ${borderColor} rounded-xl p-4 shadow-md`}>
      <h3 className={`${textColor} font-bold text-lg mb-3`}>
        {team === 'red' ? 'Красная команда' : 'Синяя команда'}
      </h3>
      <div className="space-y-2">
        {teamPlayers.length === 0 ? (
          <p className="text-gray-500 text-sm italic">Нет игроков</p>
        ) : (
          teamPlayers.map((player) => (
            <div
              key={player.id}
              className={`bg-white rounded-lg p-3 border ${
                player.id === currentPlayerId ? 'border-yellow-400 ring-2 ring-yellow-200' : 'border-gray-200'
              }`}
            >
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-800">
                  {player.nickname}
                  {player.id === currentPlayerId && (
                    <span className="ml-2 text-xs text-yellow-600">(Вы)</span>
                  )}
                </span>
                <span
                  className={`text-xs px-2 py-1 rounded ${
                    player.role === 'spymaster'
                      ? 'bg-purple-100 text-purple-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {player.role === 'spymaster' ? '👁️ Капитан' : '🕵️ Оперативник'}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
