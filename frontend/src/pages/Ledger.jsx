import React, { useEffect, useState } from 'react';
import { Shield, ShieldAlert, Link as LinkIcon, AlertCircle, RefreshCw, Bug } from 'lucide-react';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';

function Ledger() {
  const [ledger, setLedger] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const [error, setError] = useState(null);
  const [tampering, setTampering] = useState(false);

  const fetchLedger = async () => {
    try {
      setLoading(true);
      const data = await api.getLedger();
      setLedger(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  const handleVerify = async () => {
    setVerifying(true);
    setVerifyResult(null);
    try {
      const result = await api.verifyLedger();
      setVerifyResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setVerifying(false);
    }
  };

  const handleTamper = async () => {
    if (ledger.length <= 1) return;
    setTampering(true);
    try {
      const targetIndex = Math.floor(Math.random() * (ledger.length - 1)) + 1;
      await api.tamperBlock(targetIndex);
      await fetchLedger();
      const result = await api.verifyLedger();
      setVerifyResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setTampering(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading blockchain ledger..." />;
  if (error) return <div className="text-red-500 p-4 rounded-lg bg-red-500/10 border border-red-500/20">{error}</div>;

  const sortedBlocks = [...ledger].reverse();

  const getActionColor = (action) => {
    switch (action) {
      case 'GENESIS': return 'bg-slate-600/30 text-slate-300 border-slate-500/30';
      case 'MINT': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'BUFFER_HOLD': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'RETIREMENT': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'REVERSAL_BURN': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  const getBlockSummary = (block) => {
    const d = block.data || {};
    switch (block.action) {
      case 'GENESIS': return d.message || 'Genesis Block';
      case 'MINT': return `Minted ${d.credits_minted} credits (${d.tradeable} tradeable, ${d.buffer} buffer)`;
      case 'RETIREMENT': return `Retired credit ${d.credit_id}`;
      case 'REVERSAL_BURN': return `Burned ${d.credits_burned} reserve credits (${d.canopy_drop_percent}% canopy loss)`;
      default: return JSON.stringify(d);
    }
  };

  const truncateHash = (hash) => {
    if (!hash || hash === '0') return hash;
    return `${hash.substring(0, 16)}...${hash.substring(hash.length - 8)}`;
  };

  // Generate consistent colors for hash linkage visualization
  const hashColors = ['text-carbon-400', 'text-blue-400', 'text-purple-400', 'text-amber-400', 'text-pink-400', 'text-cyan-400'];

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
        <div>
          <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-3">
            Immutable Ledger
            <LinkIcon className="w-6 h-6 text-carbon-500" />
          </h1>
          <p className="text-slate-400 text-sm mt-1">{ledger.length} blocks • SHA-256 hash-linked audit trail</p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleVerify}
            disabled={verifying}
            className="bg-carbon-600 hover:bg-carbon-500 text-white px-5 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-carbon-500/20 disabled:opacity-50"
          >
            {verifying ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Shield className="w-5 h-5" />}
            Verify Integrity
          </button>
        </div>
      </div>

      {verifyResult && (
        <div className={`p-5 rounded-xl border flex items-start gap-4 ${verifyResult.valid ? 'bg-green-500/10 border-green-500/20' : 'bg-red-500/10 border-red-500/20'}`}>
          {verifyResult.valid ? (
            <Shield className="w-8 h-8 text-green-400 shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-8 h-8 text-red-400 shrink-0 mt-0.5" />
          )}
          <div>
            <h3 className={`text-lg font-bold ${verifyResult.valid ? 'text-green-400' : 'text-red-400'}`}>
              {verifyResult.valid
                ? `✓ Chain Verified — ${verifyResult.total_blocks} blocks, 0 tampering detected`
                : `✗ Tampering Detected at Block #${verifyResult.broken_at_block}`}
            </h3>
            {!verifyResult.valid && (
              <div className="mt-2 font-mono text-xs space-y-1">
                <p className="text-red-300">Expected hash: <span className="text-red-400">{truncateHash(verifyResult.expected_hash)}</span></p>
                <p className="text-red-300">Actual hash: <span className="text-red-400">{truncateHash(verifyResult.actual_hash)}</span></p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Demo Tools */}
      <details className="bg-slate-800/50 border border-slate-700 rounded-lg group">
        <summary className="p-3 cursor-pointer text-slate-400 text-sm font-medium hover:text-slate-300 flex items-center gap-2">
          <Bug className="w-4 h-4" />
          Demo Tools (Judges only)
        </summary>
        <div className="p-4 border-t border-slate-700 bg-slate-900/50">
          <p className="text-xs text-slate-500 mb-3">Simulate a malicious actor altering historical records. Then verify to show tamper detection.</p>
          <div className="flex gap-3 items-center">
            <button
              onClick={handleTamper}
              disabled={tampering || ledger.length <= 1}
              className="bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {tampering ? <RefreshCw className="w-4 h-4 animate-spin" /> : <AlertCircle className="w-4 h-4" />}
              Corrupt Random Block
            </button>
            <span className="text-xs text-slate-500 italic">Restart the app to reset the ledger data.</span>
          </div>
        </div>
      </details>

      {/* Chain Visualization */}
      <div className="relative pt-4">
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-slate-700 rounded-full"></div>

        <div className="space-y-6">
          {sortedBlocks.map((block, i) => {
            const isTampered = verifyResult && !verifyResult.valid && verifyResult.broken_at_block === block.index;
            const colorIdx = block.index % hashColors.length;

            return (
              <div key={block.index} className={`relative flex gap-6 ${isTampered ? 'animate-pulse' : ''}`}>
                {/* Node */}
                <div className={`w-16 h-16 rounded-full border-4 border-slate-900 flex items-center justify-center shrink-0 z-10 bg-slate-800 ${isTampered ? 'border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'shadow-lg'}`}>
                  <span className="font-bold text-slate-400 text-sm">#{block.index}</span>
                </div>

                {/* Block Card */}
                <div className={`flex-1 bg-slate-800 rounded-xl border ${isTampered ? 'border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'border-slate-700 shadow-lg'} p-5 relative overflow-hidden transition-all hover:border-slate-600`}>
                  <div className="absolute -right-4 -bottom-4 text-[80px] font-bold text-slate-700/10 select-none z-0 overflow-hidden leading-none pointer-events-none">
                    {block.hash?.substring(0, 6)}
                  </div>

                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-3">
                      <div className={`px-3 py-1 rounded-full text-xs font-bold border ${getActionColor(block.action)}`}>
                        {block.action}
                      </div>
                      <span className="text-slate-500 text-xs">
                        {new Date(block.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <div className="mb-3">
                      <p className="text-slate-200 font-medium">{getBlockSummary(block)}</p>
                      {block.site_id && <p className="text-slate-500 text-sm mt-1">Site: {block.site_id}</p>}
                    </div>

                    <div className="bg-slate-900/80 rounded-lg p-3 border border-slate-700/50 space-y-2 font-mono text-xs break-all">
                      <div>
                        <span className="text-slate-500 inline-block w-24">HASH:</span>
                        <span className={`font-bold ${isTampered ? 'text-red-400' : hashColors[colorIdx]}`}>{truncateHash(block.hash)}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 inline-block w-24">PREV_HASH:</span>
                        <span className={block.previous_hash === '0' ? 'text-slate-500' : hashColors[(colorIdx - 1 + hashColors.length) % hashColors.length]}>
                          {truncateHash(block.previous_hash)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Ledger;
