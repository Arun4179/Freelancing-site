import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Briefcase, ChevronRight, CheckCircle2, Clock } from 'lucide-react';

const ContractsList = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContracts = async () => {
      try {
        const res = await API.get('/contracts');
        if (res.data.success) {
          setContracts(res.data.contracts);
        }
      } catch (err) {
        console.error('Fetch contracts error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContracts();
  }, []);

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-2xl font-extrabold text-white">Active & Completed Contracts</h1>
        <p className="text-xs text-slate-400">Manage contract milestones, fund escrow, submit deliverables, and release payouts.</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading contracts...</div>
      ) : contracts.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <Briefcase size={48} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Active Contracts Found</h3>
          <p className="text-xs text-slate-400">Contracts are automatically created when a proposal is accepted.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {contracts.map((contract) => (
            <div key={contract.id} className="glass-card rounded-2xl p-6 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    contract.status === 'ACTIVE' ? 'bg-sky-500/20 text-sky-300' : 'bg-emerald-500/20 text-emerald-300'
                  }`}>
                    Contract {contract.status}
                  </span>
                  <span className="text-xs text-slate-400">Contract #{contract.id}</span>
                </div>

                <h3 className="text-lg font-bold text-white hover:text-indigo-400 transition">
                  <Link to={`/contracts/${contract.id}`}>{contract.jobPost?.title || 'Contract Agreement'}</Link>
                </h3>

                <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                  <span>Client: <strong className="text-slate-200">{contract.client?.name}</strong></span>
                  <span>•</span>
                  <span>Freelancer: <strong className="text-slate-200">{contract.freelancer?.name}</strong></span>
                  <span>•</span>
                  <span>Milestones: {(contract.milestones || []).length}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Contract Total</span>
                  <span className="text-xl font-bold text-emerald-400">₹{Number(contract.totalAmount).toLocaleString()}</span>
                </div>

                <Link
                  to={`/contracts/${contract.id}`}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition flex items-center gap-1"
                >
                  Manage Milestones <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default ContractsList;
