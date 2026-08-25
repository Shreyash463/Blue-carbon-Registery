import React, { useEffect, useState } from 'react';
import { Flame, Coins } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

function Credits() {
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [retiringId, setRetiringId] = useState(null);

  const fetchCredits = async () => {
    try {
      setLoading(true);
      const data = await api.getCredits();
      setCredits(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredits();
  }, []);

  const handleRetire = async (creditId) => {
    if (!window.confirm(`Are you sure you want to retire credit ${creditId}? This action is permanent and will record on the ledger.`)) {
      return;
    }
    
    setRetiringId(creditId);
    try {
      await api.retireCredit(creditId);
      await fetchCredits();
    } catch (err) {
      alert("Failed to retire credit: " + err.message);
    } finally {
      setRetiringId(null);
    }
  };

  if (loading && credits.length === 0) return <LoadingSpinner text="Loading credit registry..." />;
  if (error) return <div className="text-red-500 p-4 rounded-lg bg-red-500/10 border border-red-500/20">{error}</div>;

  const filteredCredits = filter === 'all' 
    ? credits 
    : credits.filter(c => c.status === filter);

  // Stats
  const stats = {
    total: credits.length,
    tradeable: credits.filter(c => c.status === 'tradeable').length,
    held: credits.filter(c => c.status === 'held_in_reserve').length,
    retired: credits.filter(c => c.status === 'retired').length,
    burned: credits.filter(c => c.status === 'burned_reversal').length
  };

  const tabs = [
    { id: 'all', label: 'All Credits' },
    { id: 'tradeable', label: 'Tradeable' },
    { id: 'held_in_reserve', label: 'Buffer Reserve' },
    { id: 'retired', label: 'Retired' },
    { id: 'burned_reversal', label: 'Burned (Reversal)' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <Coins className="w-8 h-8 text-carbon-500" />
        <h1 className="text-2xl font-bold text-slate-50">Credit Registry</h1>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
          <p className="text-slate-400 text-sm mb-1">Total Minted</p>
          <p className="text-2xl font-bold text-slate-100">{stats.total.toLocaleString()}</p>
        </div>
        <div className="bg-green-900/20 p-4 rounded-xl border border-green-500/20">
          <p className="text-green-400/80 text-sm mb-1">Tradeable</p>
          <p className="text-2xl font-bold text-green-400">{stats.tradeable.toLocaleString()}</p>
        </div>
        <div className="bg-amber-900/20 p-4 rounded-xl border border-amber-500/20">
          <p className="text-amber-400/80 text-sm mb-1">In Reserve</p>
          <p className="text-2xl font-bold text-amber-400">{stats.held.toLocaleString()}</p>
        </div>
        <div className="bg-blue-900/20 p-4 rounded-xl border border-blue-500/20">
          <p className="text-blue-400/80 text-sm mb-1">Retired</p>
          <p className="text-2xl font-bold text-blue-400">{stats.retired.toLocaleString()}</p>
        </div>
        <div className="bg-red-900/20 p-4 rounded-xl border border-red-500/20">
          <p className="text-red-400/80 text-sm mb-1">Burned</p>
          <p className="text-2xl font-bold text-red-400">{stats.burned.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden mt-8">
        <div className="flex border-b border-slate-700 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                filter === tab.id 
                  ? 'border-b-2 border-carbon-500 text-carbon-400 bg-slate-900/50' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-700">
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Credit ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Origin Site</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Mint Date</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {filteredCredits.slice(0, 100).map(credit => (
                <tr key={credit.id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="px-6 py-4 font-mono text-sm text-slate-300">{credit.id}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{credit.site_id}</td>
                  <td className="px-6 py-4"><StatusBadge status={credit.status} /></td>
                  <td className="px-6 py-4 text-sm text-slate-400">
                    {credit.minted_at ? new Date(credit.minted_at).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {credit.status === 'tradeable' && (
                      <button
                        onClick={() => handleRetire(credit.id)}
                        disabled={retiringId === credit.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-red-500/20 text-slate-300 hover:text-red-400 hover:border-red-500/30 border border-slate-600 rounded text-xs font-medium transition-colors disabled:opacity-50"
                      >
                        {retiringId === credit.id ? (
                          <div className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Flame className="w-3 h-3" />
                        )}
                        Retire
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredCredits.length > 100 && (
            <div className="p-4 text-center text-slate-500 text-sm border-t border-slate-700">
              Showing first 100 results. Use filters to narrow down.
            </div>
          )}
          {filteredCredits.length === 0 && (
            <div className="p-12 text-center text-slate-500 border-t border-slate-700">
              No credits found for this filter.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Credits;
