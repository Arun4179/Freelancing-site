import React from 'react';
import { Star } from 'lucide-react';

const RatingStars = ({ rating = 5.0, count = null, size = 16 }) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;

  return (
    <div className="flex items-center gap-1.5 text-amber-400">
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={size}
            className={`${
              i < fullStars
                ? 'fill-amber-400 text-amber-400'
                : i === fullStars && hasHalf
                ? 'fill-amber-400/50 text-amber-400'
                : 'text-slate-600'
            }`}
          />
        ))}
      </div>
      <span className="font-semibold text-slate-200 text-sm ml-0.5">{Number(rating).toFixed(1)}</span>
      {count !== null && <span className="text-xs text-slate-400">({count})</span>}
    </div>
  );
};

export default RatingStars;
