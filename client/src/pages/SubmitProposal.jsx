import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { FileText, DollarSign, Clock, ArrowRight, ArrowLeft } from 'lucide-react';

const SubmitProposal = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedPrice, setProposedPrice] = useState('');
  const [estimatedDays, setEstimatedDays] = useState('7');
  const [relevantExperience, setRelevantExperience] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await API.get(`/projects/${id}`);
        if (res.data.success) {
          setJob(res.data.job);
          setProposedPrice(res.data.job.budget);
        }
      } catch (err) {
        console.error('Fetch job error:', err);
      }
    };
    fetchJob();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await API.post(`/projects/${id}/proposals`, {
        coverLetter,
        proposedPrice: parseFloat(proposedPrice),
        estimatedDays: parseInt(estimatedDays),
        relevantExperience
      });

      if (res.data.success) {
        navigate('/my-proposals');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit proposal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6">
      
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
      >
        <ArrowLeft size={16} /> Back to Project Details
      </button>

      {job && (
        <div className="p-4 rounded-2xl glass-card border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-indigo-400">Applying For</span>
            <h2 className="text-lg font-bold text-white">{job.title}</h2>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-400">Client Budget</span>
            <span className="block text-xl font-bold text-emerald-400">₹{Number(job.budget).toLocaleString()}</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Your Proposed Price (₹) *</label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-slate-500 text-sm font-semibold">₹</span>
              <input
                type="number"
                required
                min="100"
                value={proposedPrice}
                onChange={(e) => setProposedPrice(e.target.value)}
                className="w-full pl-8 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Estimated Days to Complete *</label>
            <input
              type="number"
              required
              min="1"
              value={estimatedDays}
              onChange={(e) => setEstimatedDays(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Cover Letter *</label>
          <textarea
            rows="6"
            required
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Explain why you are the best fit for this project. Highlight relevant projects, technologies, and implementation strategy..."
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          ></textarea>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Relevant Experience & Links</label>
          <textarea
            rows="3"
            value={relevantExperience}
            onChange={(e) => setRelevantExperience(e.target.value)}
            placeholder="Links to live demo projects, GitHub repositories, or past contract achievements..."
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          ></textarea>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center justify-center gap-2"
        >
          {loading ? 'Submitting Application...' : <>Submit Proposal Now <ArrowRight size={16} /></>}
        </button>

      </form>
    </div>
  );
};

export default SubmitProposal;
