import React from 'react';

function StatCard({ title, value, icon, isNode = false }) {
  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-5 shadow-lg flex items-center">
      <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700/50 mr-4">
        {icon}
      </div>
      <div>
        <p className="text-slate-400 text-sm font-medium mb-1">{title}</p>
        {isNode ? (
          value
        ) : (
          <h3 className="text-2xl font-bold text-slate-100">{value}</h3>
        )}
      </div>
    </div>
  );
}

export default StatCard;
