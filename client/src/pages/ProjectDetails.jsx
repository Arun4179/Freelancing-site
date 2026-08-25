import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import MatchBadge from '../components/MatchBadge';
import RatingStars from '../components/RatingStars';
import { Briefcase, Calendar, DollarSign, Tag, Paperclip, User, Sparkles, CheckCircle2, ChevronRight, FileText, ArrowLeft, MessageSquare } from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [job, setJob] = useState(null);
  const [recommendedFreelancers, setRecommendedFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const res = await API.get(`/projects/${id}`);
        if (res.data.success) {
          setJob(res.data.job);

          // If client owner, also fetch recommended freelancers with Smart Match Algorithm
          if (user?.role === 'CLIENT') {
            const freeres = await API.get(`/freelancers?jobId=${id}`);
            if (freeres.data.success) {
              setRecommendedFreelancers(freeres.data.freelancers.slice(0, 3));
            }
          }
        }
      } catch (err) {
        console.error('Fetch project details error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [id, user]);

  if (loading) return <div className="text-center py-20 text-slate-500">Loading project details...</div>;
  if (!job) return <div className="text-center py-20 text-slate-400">Project not found</div>;

  const isOwner = user?.id === job.clientId;
  const isFreelancer = user?.role === 'FREELANCER';

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6">
      
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
      >
        <ArrowLeft size={16} /> Back to Projects
      </button>

      {/* Main Job Banner Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {job.category}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-900 text-slate-300 text-xs font-semibold">
                {job.experienceLevel} Level
              </span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                job.status === 'OPEN' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-sky-500/20 text-sky-300'
              }`}>
                {job.status}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{job.title}</h1>
            <p className="text-xs text-slate-400 mt-2">Posted by {job.client?.name || 'Client'} • {new Date(job.createdAt).toLocaleDateString()}</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 text-center sm:text-right shrink-0">
            <span className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Project Budget</span>
            <span className="text-3xl font-extrabold text-emerald-400">₹{Number(job.budget).toLocaleString()}</span>
            <span className="block text-xs text-slate-400 mt-0.5">{job.projectType === 'FIXED' ? 'Fixed Price Escrow' : 'Hourly Rate'}</span>
          </div>
        </div>

        {/* Requirements description */}
        <div className="space-y-3 pt-4 border-t border-slate-800">
          <h3 className="font-bold text-slate-200 text-sm">Project Description</h3>
          <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
            {job.description}
          </p>
        </div>

        {/* Required Skills */}
        <div className="space-y-2 pt-2">
          <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider">Required Technical Skills</h4>
          <div className="flex flex-wrap gap-2">
            {(job.skills || []).map((s) => (
              <span key={s.id || s.name} className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs text-indigo-300 font-medium">
                {s.name}
              </span>
            ))}
          </div>
        </div>

        {/* Action CTAs */}
        <div className="pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs text-slate-400">
            <span>Deadline: <strong className="text-slate-200">{job.deadline || 'Flexible'}</strong></span>
            <span>•</span>
            <span>{(job.proposals || []).length} Proposals</span>
          </div>

          {isFreelancer && job.status === 'OPEN' && (
            <Link
              to={`/projects/${job.id}/submit-proposal`}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center gap-2"
            >
              <FileText size={18} /> Submit Proposal
            </Link>
          )}

          {isOwner && (
            <Link
              to={`/projects/${job.id}/proposals`}
              className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition flex items-center gap-2"
            >
              <FileText size={18} /> Review Proposals ({(job.proposals || []).length})
            </Link>
          )}
        </div>

      </div>

      {/* Smart Freelancer Recommendation Section for Client Owner */}
      {isOwner && recommendedFreelancers.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles size={18} className="text-amber-400" /> Recommended Freelancers for this Project
            </h3>
            <span className="text-xs text-slate-400">Calculated via Smart Match Algorithm</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedFreelancers.map((freelancer) => {
              const profile = freelancer.freelancerProfile || {};
              return (
                <div key={freelancer.id} className="glass-card rounded-2xl p-5 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={freelancer.avatar} alt={freelancer.name} className="w-10 h-10 rounded-xl object-cover" />
                      <div>
                        <h4 className="font-bold text-slate-200 text-sm">{freelancer.name}</h4>
                        <p className="text-[11px] text-indigo-400">{profile.title}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <MatchBadge percentage={freelancer.matchScore || 95} />
                    <span className="text-xs font-bold text-emerald-400">₹{profile.hourlyRate}/hr</span>
                  </div>

                  <Link
                    to={`/freelancers/${freelancer.id}`}
                    className="w-full mt-2 block text-center py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition border border-slate-700"
                  >
                    Invite to Project
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

export default ProjectDetails;
