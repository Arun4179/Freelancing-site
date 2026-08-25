import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import RatingStars from '../components/RatingStars';
import { FileText, CheckCircle2, XCircle, ArrowLeft, Clock, DollarSign, MessageSquare, Briefcase } from 'lucide-react';

const ProposalsList = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const navigate = useNavigate();

  const fetchProposals = async () => {
    try {
      const [jobRes, propRes] = await Promise.all([
        API.get(`/projects/${id}`),
        API.get(`/projects/${id}/proposals`)
      ]);

      if (jobRes.data.success) setJob(jobRes.data.job);
      if (propRes.data.success) setProposals(propRes.data.proposals);
    } catch (err) {
      console.error('Fetch proposals error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, [id]);

  const handleAcceptProposal = async (proposalId) => {
    if (!window.confirm('Accept this proposal? A binding Contract will be automatically created with initial milestones.')) {
      return;
    }

    setActionLoading(proposalId);
    try {
      const res = await API.put(`/proposals/${proposalId}/accept`);
      if (res.data.success) {
        alert('Proposal accepted! Contract & Milestone initialized successfully.');
        navigate(`/contracts/${res.data.contract.id}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error accepting proposal');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectProposal = async (proposalId) => {
    setActionLoading(proposalId);
    try {
      const res = await API.put(`/proposals/${proposalId}/reject`);
      if (res.data.success) {
        setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, status: 'REJECTED' } : p));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error rejecting proposal');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="text-center py-20 text-slate-500">Loading proposals...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 py-6">
      
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
      >
        <ArrowLeft size={16} /> Back to Project
      </button>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Submitted Proposals</h1>
          <p className="text-xs text-slate-400">Review applicants for: <strong className="text-slate-200">{job?.title}</strong></p>
        </div>
        <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold">
          {proposals.length} Applicants
        </span>
      </div>

      {proposals.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center border border-slate-800 space-y-3">
          <FileText size={44} className="mx-auto text-slate-600" />
          <h3 className="text-lg font-bold text-slate-200">No Proposals Yet</h3>
          <p className="text-xs text-slate-400">Freelancers will submit applications soon.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((prop) => {
            const freelancer = prop.freelancer || {};
            const profile = freelancer.freelancerProfile || {};
            return (
              <div key={prop.id} className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
                
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img
                      src={freelancer.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                      alt={freelancer.name}
                      className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-500/30 shrink-0"
                    />
                    <div>
                      <h3 className="text-base font-bold text-white">
                        <Link to={`/freelancers/${freelancer.id}`} className="hover:text-indigo-400 transition">{freelancer.name}</Link>
                      </h3>
                      <p className="text-xs text-indigo-400 font-medium">{profile.title || 'Freelance Specialist'}</p>
                      <div className="mt-1">
                        <RatingStars rating={profile.averageRating || 5.0} count={6} size={14} />
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-right shrink-0">
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Proposed Bid</span>
                    <span className="text-xl font-bold text-emerald-400">₹{Number(prop.proposedPrice).toLocaleString()}</span>
                    <span className="block text-xs text-slate-400 mt-0.5">Est. {prop.estimatedDays} Days</span>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800/80 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                  <span className="block font-semibold text-slate-400 uppercase tracking-wider mb-1 text-[10px]">Cover Letter</span>
                  {prop.coverLetter}
                </div>

                {prop.relevantExperience && (
                  <div className="text-xs text-slate-400">
                    <strong className="text-slate-300">Relevant Experience:</strong> {prop.relevantExperience}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                    prop.status === 'ACCEPTED' ? 'bg-emerald-500/20 text-emerald-300' :
                    prop.status === 'REJECTED' ? 'bg-rose-500/20 text-rose-300' :
                    'bg-amber-500/20 text-amber-300'
                  }`}>
                    Status: {prop.status}
                  </span>

                  <div className="flex items-center gap-3">
                    <Link
                      to={`/messages?userId=${freelancer.id}`}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition flex items-center gap-1.5"
                    >
                      <MessageSquare size={14} /> Chat
                    </Link>

                    {prop.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => handleRejectProposal(prop.id)}
                          disabled={actionLoading === prop.id}
                          className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 font-semibold text-xs border border-rose-500/30 transition"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleAcceptProposal(prop.id)}
                          disabled={actionLoading === prop.id}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:opacity-95 text-white font-semibold text-xs shadow-lg shadow-emerald-600/20 transition flex items-center gap-1.5"
                        >
                          <CheckCircle2 size={14} /> Hire & Accept Proposal
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};

export default ProposalsList;
