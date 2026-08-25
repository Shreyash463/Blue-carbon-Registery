import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trees, Coins, Activity, ShieldCheck, MapPin } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import StatCard from '../components/StatCard';

function Dashboard() {
  const [sites, setSites] = useState([]);
  const [credits, setCredits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [sitesData, creditsData] = await Promise.all([
          api.getSites(),
          api.getCredits()
        ]);
        setSites(sitesData);
        setCredits(creditsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner text="Loading registry data..." />;
  if (error) return <div className="text-red-500 p-4 rounded-lg bg-red-500/10 border border-red-500/20">{error}</div>;

  const totalCredits = credits.length;
  const tradeable = credits.filter(c => c.status === 'tradeable').length;
  const held = credits.filter(c => c.status === 'held_in_reserve').length;
  const retired = credits.filter(c => c.status === 'retired').length;
  const activeVerifications = sites.filter(s => s.last_verified).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={<Trees className="w-6 h-6 text-carbon-400" />} 
          title="Monitored Sites" 
          value={sites.length} 
        />
        <StatCard 
          icon={<Coins className="w-6 h-6 text-blue-400" />} 
          title="Total Credits Minted" 
          value={totalCredits.toLocaleString()} 
        />
        <StatCard 
          icon={<Activity className="w-6 h-6 text-amber-400" />} 
          title="Credits Status" 
          value={
            <div className="flex gap-2 text-sm mt-1 items-center">
              <span className="text-green-400">{tradeable} T</span>
              <span className="text-slate-500">|</span>
              <span className="text-amber-400">{held} H</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-400">{retired} R</span>
            </div>
          } 
          isNode={true}
        />
        <StatCard 
          icon={<ShieldCheck className="w-6 h-6 text-green-400" />} 
          title="Active Verifications" 
          value={activeVerifications} 
        />
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4 text-slate-100">Monitored Sites</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {sites.map(site => (
            <div key={site.id} className="bg-slate-800 rounded-xl border border-slate-700 p-5 hover:border-carbon-500/50 transition-colors shadow-lg">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-slate-50">{site.name}</h3>
                  <p className="text-slate-400 text-sm flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3" />
                    {site.state} ({site.latitude.toFixed(4)}, {site.longitude.toFixed(4)})
                  </p>
                </div>
                <StatusBadge status={site.status} />
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4 bg-slate-900/50 p-4 rounded-lg">
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Area</p>
                  <p className="font-medium text-slate-200">{site.area_hectares} ha</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Credits</p>
                  <p className="font-medium text-slate-200">{site.total_credits_minted.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Last Verified</p>
                  <p className="font-medium text-slate-200 text-sm">
                    {site.last_verified ? new Date(site.last_verified).toLocaleDateString() : 'Never verified'}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Species</p>
                  <div className="flex flex-wrap gap-1">
                    {(site.dominant_species || []).map(sp => (
                      <span key={sp} className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{sp}</span>
                    ))}
                  </div>
                </div>
              </div>
              
              <Link to={`/sites/${site.id}`} className="text-carbon-400 hover:text-carbon-300 text-sm font-medium flex items-center justify-end group">
                View Details 
                <span className="transform transition-transform group-hover:translate-x-1 ml-1">→</span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
