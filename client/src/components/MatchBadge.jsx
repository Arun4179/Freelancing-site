import React from 'react';
import { Sparkles } from 'lucide-react';

const MatchBadge = ({ percentage = 85 }) => {
  let colorClass = 'from-emerald-500 to-teal-400 text-emerald-100 border-emerald-500/30';
  if (percentage < 70) {
    colorClass = 'from-indigo-500 to-sky-400 text-indigo-100 border-indigo-500/30';
  } else if (percentage < 50) {
    colorClass = 'from-amber-500 to-orange-400 text-amber-100 border-amber-500/30';
  }

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${colorClass} border shadow-lg shadow-emerald-500/10`}>
      <Sparkles size={13} className="animate-pulse" />
      <span>{percentage}% Match</span>
    </div>
  );
};

export default MatchBadge;
