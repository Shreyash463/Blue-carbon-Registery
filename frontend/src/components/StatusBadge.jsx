import React from 'react';

function StatusBadge({ status }) {
  if (!status) return null;
  
  const normalizedStatus = status.toLowerCase();
  
  let colorClass = 'bg-slate-700 text-slate-300'; // default
  let displayLabel = status.replace(/_/g, ' ').toUpperCase();

  if (normalizedStatus === 'active') {
    colorClass = 'bg-green-500/20 text-green-400 border-green-500/30';
  } else if (normalizedStatus === 'needs_verification') {
    colorClass = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    displayLabel = 'NEEDS VERIFY';
  } else if (normalizedStatus === 'degraded') {
    colorClass = 'bg-red-500/20 text-red-400 border-red-500/30';
  } else if (normalizedStatus === 'tradeable') {
    colorClass = 'bg-green-500/20 text-green-400 border-green-500/30';
  } else if (normalizedStatus === 'held_in_reserve') {
    colorClass = 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    displayLabel = 'RESERVE';
  } else if (normalizedStatus === 'retired') {
    colorClass = 'bg-slate-700 text-slate-400 border-slate-600 line-through decoration-slate-500';
  } else if (normalizedStatus === 'burned' || normalizedStatus === 'burned_reversal') {
    colorClass = 'bg-red-900/40 text-red-400 border-red-800';
    displayLabel = 'BURNED';
  }

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${colorClass}`}>
      {displayLabel}
    </span>
  );
}

export default StatusBadge;
