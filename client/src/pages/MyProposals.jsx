import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { FileText, Search, Clock, DollarSign, ExternalLink } from 'lucide-react';

const MyProposals = () => {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        const res = await API.get('/proposals/my');
        if (res.data.success) {
          setProposals(res.data.proposals);
        }
      } catch (err) {
        console.error('Fetch my proposals error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, []);

  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">My Submitted Proposals</h1>
          <p className="text-xs text-slate-400">Track application statuses and contract awards.</p>
        </div>
        <Link to="/projects" className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition">
          Find More Projects
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500">Loading proposals...</div>
      ) : proposals.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <FileText size={48} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Proposals Submitted Yet</h3>
          <p className="text-xs text-slate-400">Search for open projects and send your first pitch.</p>
          <Link to="/projects" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold text-xs">
            Browse Projects
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((prop) => (
            <div key={prop.id} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white hover:text-indigo-400 transition">
                    <Link to={`/projects/${prop.jobPostId}`}>{prop.jobPost?.title || 'Project'}</Link>
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Client: {prop.jobPost?.client?.name || 'Client'} • Submitted {new Date(prop.createdAt).toLocaleDateString()}</p>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xl font-bold text-emerald-400">₹{Number(prop.proposedPrice).toLocaleString()}</span>
                  <span className={`block text-[10px] font-bold uppercase tracking-wider mt-0.5 ${
                    prop.status === 'ACCEPTED' ? 'text-emerald-400' :
                    prop.status === 'REJECTED' ? 'text-rose-400' :
                    'text-amber-400'
                  }`}>
                    Status: {prop.status}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 line-clamp-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                {prop.coverLetter}
              </p>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default MyProposals;
