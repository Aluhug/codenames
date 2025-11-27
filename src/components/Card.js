'use client';

export default function Card({ card, index, isSpymaster, onReveal, disabled }) {
  const getCardColor = () => {
    if (card.revealed) {
      switch (card.type) {
        case 'red':
          return 'bg-red-500 text-white';
        case 'blue':
          return 'bg-blue-500 text-white';
        case 'neutral':
          return 'bg-yellow-100 text-gray-800';
        case 'assassin':
          return 'bg-black text-white';
        default:
          return 'bg-gray-200';
      }
    }

    if (isSpymaster && !card.revealed) {
      switch (card.type) {
        case 'red':
          return 'bg-red-100 border-2 border-red-500';
        case 'blue':
          return 'bg-blue-100 border-2 border-blue-500';
        case 'neutral':
          return 'bg-yellow-50 border-2 border-yellow-400';
        case 'assassin':
          return 'bg-gray-800 border-2 border-black text-white';
        default:
          return 'bg-gray-200';
      }
    }

    return 'bg-amber-50 hover:bg-amber-100 border-2 border-amber-200';
  };

  const handleClick = () => {
    if (!card.revealed && !disabled) {
      onReveal(index);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || card.revealed}
      className={`
        ${getCardColor()}
        rounded-lg shadow-md p-4
        transition-all duration-200
        font-semibold text-lg
        flex items-center justify-center text-center
        ${!card.revealed && !disabled ? 'hover:shadow-lg hover:scale-105 cursor-pointer' : ''}
        ${card.revealed ? 'opacity-90' : ''}
        ${disabled && !card.revealed ? 'cursor-not-allowed opacity-75' : ''}
        min-h-[100px]
      `}
    >
      <span className="break-words">{card.word}</span>
    </button>
  );
}
