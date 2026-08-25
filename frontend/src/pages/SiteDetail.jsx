import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Satellite, Plane, Radio, CheckCircle2, AlertTriangle, XCircle, Play } from 'lucide-react';
import api from '../api/client';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';

function SiteDetail() {
  const { siteId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyStep, setVerifyStep] = useState(0);
  const [verifyResult, setVerifyResult] = useState(null);

  const fetchSite = async () => {
    try {
      setLoading(true);
      const result = await api.getSite(siteId);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSite();
  }, [siteId]);

  const handleVerify = async () => {
    setVerifying(true);
    setVerifyResult(null);
    setVerifyStep(1);

    const stepTimers = [
      setTimeout(() => setVerifyStep(2), 1500),
      setTimeout(() => setVerifyStep(3), 3000),
      setTimeout(() => setVerifyStep(4), 4500),
    ];

    try {
      const result = await api.verifySite(siteId);
      // Wait for animation to finish
      setTimeout(() => {
        setVerifyResult(result);
        setVerifying(false);
        setVerifyStep(0);
        // Refresh site data
        fetchSite();
      }, 6000);
    } catch (err) {
      stepTimers.forEach(clearTimeout);
      setError('Verification failed: ' + err.message);
      setVerifying(false);
      setVerifyStep(0);
    }
  };

  if (loading) return <LoadingSpinner text="Loading site details..." />;
  if (error) return <div className="text-red-500 p-4 rounded-lg bg-red-500/10 border border-red-500/20">{error}</div>;
  if (!data) return <div>Site not found</div>;

  const site = data.site;
  const readings = data.latest_readings;

  const steps = [
    'Initiating verification...',
    'Pulling multi-modal sensor data...',
    'Running dMRV consensus check...',
    'Calculating carbon tonnage delta...',
    'Minting credits on ledger...'
  ];

  const getValueColor = (value, goodMin, goodMax) => {
    if (value >= goodMin && value <= goodMax) return 'text-green-400';
    if (value >= goodMin * 0.8) return 'text-amber-400';
    return 'text-red-400';
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-3">
            {site.name}
            <StatusBadge status={site.status} />
          </h1>
          <p className="text-slate-400">
            {site.state} • {site.area_hectares.toLocaleString()} ha • {site.latitude.toFixed(4)}°N, {site.longitude.toFixed(4)}°E
          </p>
        </div>
      </div>

      {/* Map Placeholder */}
      <div className="h-48 bg-slate-800 rounded-xl border border-slate-700 relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-0"></div>
        <div className="z-10 flex flex-col items-center">
          <div className="w-12 h-12 bg-carbon-500/20 rounded-full flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 bg-carbon-500 rounded-full"></div>
          </div>
          <p className="mt-2 text-carbon-400 font-mono text-sm bg-slate-900/80 px-3 py-1 rounded-md border border-slate-700">
            LAT {site.latitude.toFixed(4)} LON {site.longitude.toFixed(4)}
          </p>
        </div>
      </div>

      {/* Site info bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Verifications</p>
          <p className="text-xl font-bold text-slate-100">{site.verification_count || 0}</p>
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Credits Minted</p>
          <p className="text-xl font-bold text-slate-100">{(site.total_credits_minted || 0).toLocaleString()}</p>
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Last Canopy</p>
          <p className="text-xl font-bold text-slate-100">{site.last_canopy_cover ? `${site.last_canopy_cover}%` : 'N/A'}</p>
        </div>
        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Last Verified</p>
          <p className="text-sm font-medium text-slate-200">{site.last_verified ? new Date(site.last_verified).toLocaleDateString() : 'Never'}</p>
        </div>
      </div>

      {/* Data Sources Panel */}
      <h2 className="text-xl font-semibold text-slate-100 mt-8">Latest Sensor Readings</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Satellite */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-3">
            <Satellite className="w-5 h-5 text-blue-400" />
            <h3 className="font-semibold text-slate-200">Satellite Data</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">NDVI</span>
              <span className={`font-mono ${getValueColor(readings?.satellite?.ndvi || 0, 0.5, 1.0)}`}>
                {readings?.satellite?.ndvi?.toFixed(3) || 'N/A'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Canopy Cover</span>
              <span className={`font-mono ${getValueColor(readings?.satellite?.canopy_cover_percent || 0, 60, 100)}`}>
                {readings?.satellite?.canopy_cover_percent?.toFixed(1) || 'N/A'}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Biomass Density</span>
              <span className="font-mono text-slate-200">
                {readings?.satellite?.biomass_density_kg_per_ha ? (readings.satellite.biomass_density_kg_per_ha / 1000).toFixed(1) : 'N/A'} t/ha
              </span>
            </div>
          </div>
        </div>

        {/* Drone */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-3">
            <Plane className="w-5 h-5 text-purple-400" />
            <h3 className="font-semibold text-slate-200">Drone Survey</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Canopy Cover</span>
              <span className={`font-mono ${getValueColor(readings?.drone?.canopy_cover_percent || 0, 60, 100)}`}>
                {readings?.drone?.canopy_cover_percent?.toFixed(1) || 'N/A'}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Canopy Height</span>
              <span className="font-mono text-slate-200">{readings?.drone?.canopy_height_m?.toFixed(1) || 'N/A'} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Tree Density</span>
              <span className="font-mono text-slate-200">{readings?.drone?.tree_density_per_ha?.toFixed(0) || 'N/A'}/ha</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Health Index</span>
              <span className={`font-mono ${getValueColor(readings?.drone?.health_index || 0, 0.6, 1.0)}`}>
                {readings?.drone?.health_index?.toFixed(2) || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        {/* Sensor */}
        <div className="bg-slate-800 rounded-xl border border-slate-700 p-5">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-700 pb-3">
            <Radio className="w-5 h-5 text-amber-400" />
            <h3 className="font-semibold text-slate-200">Ground Sensors</h3>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Soil Salinity</span>
              <span className={`font-mono ${getValueColor(35 - (readings?.sensor?.soil_salinity_ppt || 0), 0, 35)}`}>
                {readings?.sensor?.soil_salinity_ppt?.toFixed(1) || 'N/A'} ppt
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Soil Carbon</span>
              <span className={`font-mono ${getValueColor(readings?.sensor?.soil_carbon_percent || 0, 3, 10)}`}>
                {readings?.sensor?.soil_carbon_percent?.toFixed(2) || 'N/A'}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Water Level</span>
              <span className="font-mono text-slate-200">{readings?.sensor?.water_level_m?.toFixed(2) || 'N/A'} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Temperature</span>
              <span className="font-mono text-slate-200">{readings?.sensor?.temperature_c?.toFixed(1) || 'N/A'}°C</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-sm">Humidity</span>
              <span className="font-mono text-slate-200">{readings?.sensor?.humidity_percent?.toFixed(1) || 'N/A'}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Verification Section */}
      <div className="mt-8 bg-slate-800 rounded-xl border border-slate-700 p-6 overflow-hidden relative">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-100">Verification & Minting</h2>
          <button
            onClick={handleVerify}
            disabled={verifying}
            className="bg-carbon-600 hover:bg-carbon-500 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-carbon-500/20"
          >
            {verifying ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Play className="w-4 h-4" />}
            {verifying ? 'Running Pipeline...' : 'Run Verification'}
          </button>
        </div>

        {verifying && (
          <div className="bg-slate-900 rounded-lg p-6 border border-slate-700 mt-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-8 h-8 rounded-full border-2 border-carbon-500 border-t-transparent animate-spin"></div>
              <p className="text-carbon-400 font-medium text-lg">{steps[verifyStep]}</p>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-2">
              <div className="bg-carbon-500 h-2 rounded-full transition-all duration-500 ease-out" style={{ width: `${(verifyStep / 4) * 100}%` }}></div>
            </div>
          </div>
        )}

        {verifyResult && (
          <div className={`mt-4 p-6 rounded-lg border ${verifyResult.status === 'success' ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
            <div className="flex items-start gap-4">
              {verifyResult.status === 'success' ? (
                <CheckCircle2 className="w-8 h-8 text-green-400 shrink-0 mt-1" />
              ) : (
                <XCircle className="w-8 h-8 text-red-400 shrink-0 mt-1" />
              )}

              <div className="flex-1">
                <h3 className={`text-xl font-bold mb-2 ${verifyResult.status === 'success' ? 'text-green-400' : 'text-red-400'}`}>
                  {verifyResult.status === 'success' ? 'Verification Passed ✓' : 'Verification Failed'}
                </h3>

                {verifyResult.status === 'failed' && (
                  <p className="text-red-300 mb-4">{verifyResult.reason} — {verifyResult.consensus_details?.details}</p>
                )}

                {verifyResult.status === 'success' && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 bg-slate-900/50 p-4 rounded-lg">
                      <div>
                        <p className="text-slate-400 text-xs uppercase">Agreement</p>
                        <p className="text-lg font-mono text-slate-200">{verifyResult.consensus?.agreement_score?.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs uppercase">CO₂ Tonnage</p>
                        <p className="text-lg font-mono text-slate-200">{verifyResult.carbon?.tonnage?.toLocaleString()} t</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs uppercase">Tradeable</p>
                        <p className="text-lg font-mono text-green-400">+{Math.floor(verifyResult.carbon?.tonnage * 0.8)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs uppercase">Buffer Reserve</p>
                        <p className="text-lg font-mono text-amber-400">+{Math.floor(verifyResult.carbon?.tonnage * 0.2)}</p>
                      </div>
                    </div>

                    {verifyResult.reversal && (
                      <div className="mt-4 p-4 bg-red-500/20 border border-red-500/30 rounded-lg flex items-center gap-3">
                        <AlertTriangle className="w-6 h-6 text-red-400 shrink-0" />
                        <div>
                          <p className="text-red-200 font-bold">⚠ Reversal Event Detected</p>
                          <p className="text-red-300/80 text-sm">Canopy dropped by {verifyResult.reversal.canopy_drop_percent}%. {verifyResult.reversal.credits_burned} buffer credits were burned to compensate for the loss.</p>
                        </div>
                      </div>
                    )}

                    <div className="mt-6">
                      <h4 className="text-sm font-semibold text-slate-300 mb-2 uppercase tracking-wider">AI Analysis Summary</h4>
                      <div className="bg-slate-900 p-4 rounded-lg border border-slate-700">
                        <p className="text-slate-300 text-sm leading-relaxed">{verifyResult.analysis?.summary}</p>
                        {verifyResult.analysis?.anomalies?.length > 0 && (
                          <div className="mt-3 space-y-1">
                            {verifyResult.analysis.anomalies.map((a, i) => (
                              <p key={i} className="text-amber-400 text-xs flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> {a}
                              </p>
                            ))}
                          </div>
                        )}
                        <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
                          <span>Confidence: {(verifyResult.analysis?.confidence * 100)?.toFixed(0)}%</span>
                          <span>Recommendation: {verifyResult.analysis?.recommendation}</span>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SiteDetail;
