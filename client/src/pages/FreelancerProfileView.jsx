import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import RatingStars from '../components/RatingStars';
import MatchBadge from '../components/MatchBadge';
import { MapPin, DollarSign, Briefcase, ExternalLink, MessageSquare, Star, ArrowLeft } from 'lucide-react';

const FreelancerProfileView = () => {
  const { id } = useParams();
  const [freelancer, setFreelancer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFreelancer = async () => {
      try {
        const res = await API.get(`/freelancers/${id}`);
        if (res.data.success) {
          setFreelancer(res.data.freelancer);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFreelancer();
  }, [id]);

  if (loading) return <div className="text-center py-20 text-slate-500">Loading freelancer profile...</div>;
  if (!freelancer) return <div className="text-center py-20 text-slate-400">Freelancer not found</div>;

  const profile = freelancer.freelancerProfile || {};
  const portfolioList = profile.portfolioProjects || [];
  const reviewsList = freelancer.receivedReviews || [];

  return (
    <div className="max-w-5xl mx-auto space-y-8 py-6">
      
      <Link to="/freelancers" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
        <ArrowLeft size={16} /> Back to Freelancers
      </Link>

      {/* Header Info Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          
          <div className="flex items-start gap-4">
            <img src={freelancer.avatar} alt={freelancer.name} className="w-16 h-16 rounded-2xl object-cover ring-4 ring-indigo-500/30" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white">{freelancer.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 uppercase border border-indigo-500/30">
                  {profile.experienceLevel}
                </span>
              </div>
              <p className="text-sm font-semibold text-indigo-400 mt-0.5">{profile.title}</p>
              
              <div className="flex items-center gap-3 text-xs text-slate-400 mt-2">
                <RatingStars rating={profile.averageRating || 5.0} count={reviewsList.length} />
                <span>•</span>
                <span className="flex items-center gap-1"><MapPin size={13} /> {profile.location || 'Remote'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right mr-2">
              <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Hourly Rate</span>
              <span className="text-2xl font-extrabold text-emerald-400">₹{profile.hourlyRate}/hr</span>
            </div>

            <Link
              to={`/messages?userId=${freelancer.id}`}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-lg"
            >
              <MessageSquare size={16} /> Send Direct Message
            </Link>
          </div>

        </div>

        {/* Bio */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          <h3 className="font-bold text-slate-200 text-sm">About</h3>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line">
            {profile.bio || freelancer.bio}
          </p>
        </div>

        {/* Skills */}
        <div className="space-y-2 pt-2">
          <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider">Skills & Tech Stack</h4>
          <div className="flex flex-wrap gap-2">
            {(profile.skills || []).map((s) => (
              <span key={s.id || s.name} className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs text-indigo-300 font-medium">
                {s.name}
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* Portfolio Showcase */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Briefcase size={20} className="text-indigo-400" /> Portfolio Projects ({portfolioList.length})
        </h2>

        {portfolioList.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 text-xs">No portfolio projects uploaded yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {portfolioList.map((item) => (
              <div key={item.id} className="glass-card rounded-2xl overflow-hidden border border-slate-800 flex flex-col justify-between">
                <img src={item.imageUrl} alt={item.title} className="w-full h-44 object-cover border-b border-slate-800" />
                <div className="p-5 space-y-2">
                  <h3 className="font-bold text-white text-sm">{item.title}</h3>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.description}</p>
                </div>
                {item.projectUrl && (
                  <div className="p-4 border-t border-slate-800">
                    <a href={item.projectUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-indigo-400 hover:underline flex items-center gap-1">
                      View Live Project <ExternalLink size={12} />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reviews Received */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Star size={20} className="text-amber-400" /> Client Reviews ({reviewsList.length})
        </h2>

        {reviewsList.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl text-center text-slate-500 text-xs">No client reviews submitted yet.</div>
        ) : (
          <div className="space-y-3">
            {reviewsList.map((rev) => (
              <div key={rev.id} className="glass-card p-4 rounded-2xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img src={rev.reviewer?.avatar} alt="Reviewer" className="w-8 h-8 rounded-xl object-cover" />
                    <div>
                      <h4 className="font-bold text-slate-200 text-xs">{rev.reviewer?.name}</h4>
                      <RatingStars rating={rev.overallRating} size={12} />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-500">{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-xs text-slate-300">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default FreelancerProfileView;
